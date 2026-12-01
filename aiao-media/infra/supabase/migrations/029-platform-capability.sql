BEGIN;

-- 指纹单独保存在私有 schema；审计及 RPC 回执只保留原有的公开摘要。
CREATE TABLE IF NOT EXISTS media_private.platform_capability_requests (
  audit_id bigint PRIMARY KEY REFERENCES public.media_admin_audit(id) ON DELETE CASCADE,
  fingerprint bytea NOT NULL
);
REVOKE ALL ON media_private.platform_capability_requests FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION media_private.public_platform_configuration(p_models jsonb, p_capabilities jsonb)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object(
    'models', COALESCE((
      SELECT jsonb_agg((item - ARRAY['baseUrl','model','apiKey','secret']) || jsonb_build_object(
        'credentialsConfigured', COALESCE(item->>'apiKey','') <> '' OR COALESCE(item->>'secret','') <> '') ORDER BY pos)
      FROM jsonb_array_elements(p_models) WITH ORDINALITY t(item,pos)
    ), '[]'::jsonb),
    'capabilities', COALESCE((
      SELECT jsonb_agg((item - ARRAY['protocol','baseUrl','model','apiKey','secret','path']) || jsonb_build_object(
        'credentialsConfigured', COALESCE(item->>'apiKey','') <> '' OR COALESCE(item->>'secret','') <> '') ORDER BY pos)
      FROM jsonb_array_elements(p_capabilities) WITH ORDINALITY t(item,pos)
    ), '[]'::jsonb)
  );
$$;

-- Worker 按同一公开契约读取整个目录，拒绝会使其他能力一并不可读的条目。
CREATE OR REPLACE FUNCTION media_private.capability_limit(n jsonb, ceiling_value integer)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT CASE WHEN jsonb_typeof(n) = 'number' THEN
    n::numeric BETWEEN 1 AND ceiling_value AND trunc(n::numeric) = n::numeric ELSE false END;
$$;

CREATE OR REPLACE FUNCTION media_private.capability_choices(
  values_json jsonb, min_items integer, max_items integer, item_rule jsonpath
) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT CASE WHEN jsonb_typeof(values_json) = 'array' THEN
    jsonb_array_length(values_json) BETWEEN min_items AND max_items
    AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(values_json) v
      WHERE jsonb_path_exists(v, item_rule, '{}'::jsonb, true) IS NOT TRUE)
    ELSE false END;
$$;

CREATE OR REPLACE FUNCTION media_private.valid_capability_parameters(c jsonb)
RETURNS boolean LANGUAGE plpgsql IMMUTABLE SET search_path = '' AS $$
DECLARE
  op text := c->>'operation';
  inp jsonb := c->'input';
  outp jsonb := c->'output';
  params jsonb := c->'parameters';
  language_rule jsonpath := 'strict $ ? (@.type() == "string" && @ like_regex "^[A-Za-z]{2,12}(-[A-Za-z0-9]{2,8})?$")';
BEGIN
  IF op = 'speech-to-text' THEN
    RETURN inp - ARRAY['mediaTypes','maxBytes','maxDurationMs'] = '{}'
      AND inp->'mediaTypes' = '["audio/wav"]' AND outp = '{"mediaTypes":["application/json"]}'
      AND media_private.capability_limit(inp->'maxBytes', 16777216)
      AND media_private.capability_limit(inp->'maxDurationMs', 600000)
      AND params - 'languages' = '{}' AND media_private.capability_choices(params->'languages',0,50,language_rule);
  END IF;
  IF inp IS DISTINCT FROM jsonb_build_object('textMaxLength',CASE op WHEN 'text-to-speech' THEN 500 ELSE 1000 END)
    OR outp - ARRAY['mediaTypes','maxBytes','maxDurationMs'] <> '{}'
    OR outp->'mediaTypes' IS DISTINCT FROM
       (CASE op WHEN 'text-to-video' THEN '["video/mp4"]' ELSE '["audio/wav"]' END)::jsonb
    OR NOT media_private.capability_limit(outp->'maxDurationMs',CASE op WHEN 'text-to-speech' THEN 120000 ELSE 300000 END)
    OR NOT media_private.capability_limit(outp->'maxBytes',CASE op WHEN 'text-to-speech' THEN 8388608
        WHEN 'text-to-music' THEN 33554432 ELSE 67108864 END) THEN RETURN false; END IF;
  IF op = 'text-to-speech' THEN
    RETURN params - ARRAY['languages','voices','speeds'] = '{}'
      AND media_private.capability_choices(params->'languages',1,50,language_rule)
      AND media_private.capability_choices(params->'speeds',1,20,'strict $ ? (@.type() == "number" && @ > 0 && @ <= 4)')
      AND media_private.capability_choices(params->'voices',1,200,
        'strict $ ? (@.type() == "object" && @.id.type() == "string" && @.id like_regex "^[A-Za-z0-9_-]{1,128}$" && @.label.type() == "string")')
      AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(params->'voices') v
        WHERE v - ARRAY['id','label'] <> '{}' OR length(btrim(v->>'label')) = 0 OR length(v->>'label') > 80
          OR v->>'label' ~ '[[:cntrl:]]');
  END IF;
  IF NOT media_private.capability_choices(params->'durationsSeconds',1,20,
    'strict $ ? (@.type() == "number" && @ >= 1 && @ <= 300 && @.floor() == @)') THEN RETURN false; END IF;
  IF op = 'text-to-music' THEN
    RETURN params - ARRAY['durationsSeconds','instrumental'] = '{}'
      AND media_private.capability_choices(params->'instrumental',1,4,'strict $ ? (@.type() == "boolean")');
  END IF;
  RETURN op = 'text-to-video' AND params - ARRAY['durationsSeconds','ratios','resolutions'] = '{}'
    AND media_private.capability_choices(params->'ratios',1,20,'strict $ ? (@.type() == "string" && @ like_regex "^[0-9]{1,2}:[0-9]{1,2}$")')
    AND media_private.capability_choices(params->'resolutions',1,20,
      'strict $ ? (@.type() == "string" && @ like_regex "^.{1,80}$")')
    AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements_text(params->'resolutions') v
      WHERE btrim(v) = '' OR v ~ '[[:cntrl:]]');
END;
$$;
REVOKE ALL ON FUNCTION media_private.capability_limit(jsonb,integer),
  media_private.capability_choices(jsonb,integer,integer,jsonpath),
  media_private.valid_capability_parameters(jsonb) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.media_admin_platform_configuration_self_write(
  p_revision bigint, p_request_id uuid, p_change jsonb
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  actor uuid := auth.uid();
  action_name text := p_change->>'action';
  entry jsonb := p_change->'entry';
  target jsonb := entry->'target';
  patch jsonb := entry->'changes';
  identity_keys text[] := ARRAY['providerInstanceId', 'providerRevision', 'modelId', 'operation'];
  editable_keys text[] := ARRAY['label','credits','baseUrl','model','protocol','path','apiKey','input','parameters','output'];
  current_row public.media_platform_configuration;
  entries jsonb;
  position integer;
  matches integer;
  previous jsonb;
  candidate jsonb;
  digest bytea := sha256(convert_to(jsonb_build_array(p_revision,p_change)::text,'UTF8'));
  audit public.media_admin_audit;
  receipt jsonb;
BEGIN
  IF NOT public.media_admin_authorized(actor) THEN
    RAISE EXCEPTION 'Administrator authorization required' USING ERRCODE = '42501';
  END IF;
  IF p_request_id IS NULL OR p_revision IS NULL OR p_revision < 0 OR action_name IS NULL
    OR action_name NOT IN ('create','update','delete') OR jsonb_typeof(entry) IS DISTINCT FROM 'object'
    OR p_change - ARRAY['action','entry'] <> '{}' OR octet_length(p_change::text) > 131072 THEN
    RAISE EXCEPTION 'Invalid capability command' USING ERRCODE = '22023';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('media-platform-configuration', 0));
  SELECT * INTO audit FROM public.media_admin_audit WHERE actor_id = actor AND request_id = p_request_id;
  IF FOUND THEN
    IF EXISTS (SELECT 1 FROM media_private.platform_capability_requests
               WHERE audit_id = audit.id AND fingerprint = digest) THEN
      RETURN audit.after_data;
    END IF;
    RAISE EXCEPTION 'Request ID reused' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO current_row FROM public.media_platform_configuration WHERE id = 'default' FOR UPDATE;
  IF current_row.last_request_id = p_request_id THEN
    RAISE EXCEPTION 'Request ID reused' USING ERRCODE = '22023';
  END IF;
  IF COALESCE(current_row.revision, 0) <> p_revision THEN
    RAISE EXCEPTION 'Platform configuration revision conflict' USING ERRCODE = 'PT409';
  END IF;
  entries := COALESCE(current_row.capabilities, '[]'::jsonb);
  IF action_name = 'create' THEN
    IF entry - (editable_keys || ARRAY['kind','modelId','operation']) <> '{}' OR NOT entry ? 'apiKey' THEN
      RAISE EXCEPTION 'Invalid new capability' USING ERRCODE = '22023';
    END IF;
    candidate := entry || jsonb_build_object('providerInstanceId', gen_random_uuid(), 'providerRevision', 1);
    position := jsonb_array_length(entries);
  ELSE
    IF jsonb_typeof(target) IS DISTINCT FROM 'object' OR NOT target ?& identity_keys OR target - identity_keys <> '{}'
      OR (action_name = 'delete' AND entry - 'target' <> '{}')
      OR (action_name = 'update' AND (entry - ARRAY['target','changes'] <> '{}' OR jsonb_typeof(patch) IS DISTINCT FROM 'object'
        OR patch = '{}' OR patch - editable_keys <> '{}')) THEN
      RAISE EXCEPTION 'Invalid capability target or changes' USING ERRCODE = '22023';
    END IF;
    SELECT count(*), min(pos)-1 INTO matches, position
      FROM jsonb_array_elements(entries) WITH ORDINALITY t(item,pos) WHERE item @> target;
    IF matches <> 1 THEN
      RAISE EXCEPTION 'Capability missing or ambiguous' USING ERRCODE = 'PT409';
    END IF;
    previous := entries->position;
    IF action_name = 'update' THEN
      IF patch ? 'baseUrl' AND patch->'baseUrl' <> previous->'baseUrl' AND NOT patch ? 'apiKey' THEN
        RAISE EXCEPTION 'New provider address requires a new credential' USING ERRCODE = '22023';
      END IF;
      IF patch ? 'apiKey' THEN previous := previous - 'secret'; END IF;
      candidate := previous || patch || jsonb_build_object('providerRevision', (
        SELECT max((item->>'providerRevision')::bigint) + 1 FROM jsonb_array_elements(entries) item
          WHERE item @> (target - 'providerRevision')
      ));
    END IF;
  END IF;

  IF action_name = 'delete' THEN
    entries := entries - position;
  ELSE
    IF NOT COALESCE(
      candidate ?& ARRAY['kind','operation','label','modelId','credits','model','protocol','baseUrl','input','parameters','output']
      AND candidate->>'operation' IN ('text-to-speech','speech-to-text','text-to-music','text-to-video')
      AND candidate->>'kind' = CASE candidate->>'operation' WHEN 'text-to-video' THEN 'video' ELSE 'audio' END
      AND jsonb_typeof(candidate->'credits') = 'number' AND media_private.capability_limit(candidate->'credits',2147483647) AND (candidate->>'providerRevision')::bigint <= 2147483647
      AND jsonb_typeof(candidate->'label') = 'string' AND btrim(candidate->>'label') <> '' AND length(candidate->>'label') <= 80
      AND candidate->>'label' !~ '[[:cntrl:]]' AND candidate->>'modelId' ~ '^[a-zA-Z0-9._:-]{1,128}$'
      AND jsonb_typeof(candidate->'model') = 'string' AND jsonb_typeof(candidate->'modelId') = 'string'
      AND candidate->>'model' ~ '^[a-zA-Z0-9._:-]{1,128}$' AND candidate->>'protocol' IN ('openai','minimax')
      AND candidate->>'baseUrl' ~ '^https://[^/@?#[:space:]]+(/[^?#[:space:]]*)?$'
      AND (NOT candidate ? 'path' OR candidate->>'path' ~ '^/[a-zA-Z0-9._~!$&''()*+,;=:@%/-]{1,180}$')
      AND (CASE WHEN candidate ? 'apiKey' THEN jsonb_typeof(candidate->'apiKey') = 'string'
            AND length(btrim(candidate->>'apiKey')) > 0 ELSE candidate->>'secret' ~ '^[A-Z][A-Z0-9_]{0,79}$' END)
      AND jsonb_typeof(candidate->'input') = 'object' AND jsonb_typeof(candidate->'output') = 'object'
      AND jsonb_typeof(candidate->'parameters') = 'object'
      AND media_private.valid_capability_parameters(candidate)
      AND (candidate->>'operation' <> 'speech-to-text' OR candidate->>'protocol' <> 'minimax'
        OR coalesce(candidate->>'path','') NOT LIKE '%/speech_to_text'
        OR (action_name = 'update' AND NOT patch ?| ARRAY['input','protocol','path'])
        OR media_private.capability_limit(candidate #> '{input,maxDurationMs}',500000)), false) THEN
      RAISE EXCEPTION 'Invalid media capability' USING ERRCODE = '22023';
    END IF;
    entries := jsonb_set(entries, ARRAY[position::text], candidate, true);
  END IF;

  -- 与批量导入共用目录上限、版本推进、写入和审计事务。
  receipt := public.media_admin_platform_configuration(actor, p_revision, p_request_id, NULL, entries);
  INSERT INTO media_private.platform_capability_requests(audit_id, fingerprint)
    SELECT id, digest FROM public.media_admin_audit WHERE actor_id = actor AND request_id = p_request_id;
  RETURN receipt;
END;
$$;
REVOKE ALL ON FUNCTION public.media_admin_platform_configuration_self_write(bigint,uuid,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.media_admin_platform_configuration_self_write(bigint,uuid,jsonb) TO authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
