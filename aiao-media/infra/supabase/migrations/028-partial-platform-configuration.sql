BEGIN;

CREATE OR REPLACE FUNCTION public.media_admin_platform_configuration(
  p_actor uuid,
  p_revision bigint,
  p_request_id uuid,
  p_models jsonb,
  p_capabilities jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  current_row public.media_platform_configuration;
  next_revision bigint;
  fingerprint text;
  result jsonb;
BEGIN
  IF NOT public.media_admin_authorized(p_actor) THEN
    RAISE EXCEPTION 'Administrator authorization required' USING ERRCODE = '42501';
  END IF;
  IF (p_models IS NULL AND p_capabilities IS NULL) OR p_revision IS NULL OR p_revision < 0 OR p_request_id IS NULL OR
     pg_catalog.jsonb_typeof(p_models) <> 'array' OR pg_catalog.jsonb_typeof(p_capabilities) <> 'array' OR
     pg_catalog.jsonb_array_length(p_models) > 20 OR pg_catalog.jsonb_array_length(p_capabilities) > 200 THEN
    RAISE EXCEPTION 'Invalid platform configuration' USING ERRCODE = '22023';
  END IF;

  fingerprint := pg_catalog.md5(COALESCE(p_models::text, 'null') || ':' || COALESCE(p_capabilities::text, 'null'));
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('media-platform-configuration', 0));
  SELECT * INTO current_row FROM public.media_platform_configuration WHERE id = 'default' FOR UPDATE;

  IF current_row.last_request_id = p_request_id THEN
    IF current_row.last_fingerprint IS DISTINCT FROM fingerprint THEN
      RAISE EXCEPTION 'Request ID reused' USING ERRCODE = '22023';
    END IF;
    RETURN pg_catalog.jsonb_build_object(
      'revision', current_row.revision,
      'modelCount', pg_catalog.jsonb_array_length(current_row.models),
      'capabilityCount', pg_catalog.jsonb_array_length(current_row.capabilities)
    );
  END IF;

  IF COALESCE(current_row.revision, 0) <> p_revision THEN
    RAISE EXCEPTION 'Platform configuration revision conflict' USING ERRCODE = 'PT409';
  END IF;

  -- 在修订核对和加锁之后补齐留空的目录，保留私密字段。
  p_models := COALESCE(p_models, current_row.models, '[]'::jsonb);
  p_capabilities := COALESCE(p_capabilities, current_row.capabilities, '[]'::jsonb);
  next_revision := p_revision + 1;
  INSERT INTO public.media_platform_configuration(
    id, revision, models, capabilities, last_request_id, last_fingerprint, updated_at, updated_by
  )
  VALUES ('default', next_revision, p_models, p_capabilities, p_request_id, fingerprint, pg_catalog.now(), p_actor)
  ON CONFLICT (id) DO UPDATE SET
    revision = EXCLUDED.revision,
    models = EXCLUDED.models,
    capabilities = EXCLUDED.capabilities,
    last_request_id = EXCLUDED.last_request_id,
    last_fingerprint = EXCLUDED.last_fingerprint,
    updated_at = EXCLUDED.updated_at,
    updated_by = EXCLUDED.updated_by;

  result := pg_catalog.jsonb_build_object(
    'revision', next_revision,
    'modelCount', pg_catalog.jsonb_array_length(p_models),
    'capabilityCount', pg_catalog.jsonb_array_length(p_capabilities)
  );
  INSERT INTO public.media_admin_audit(actor_id, action, target_id, request_id, before_data, after_data)
  VALUES (
    p_actor,
    'platform-configuration',
    'default',
    p_request_id,
    CASE WHEN current_row.id IS NULL THEN NULL ELSE pg_catalog.jsonb_build_object('revision', current_row.revision) END,
    result
  );
  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.media_admin_platform_configuration(uuid, bigint, uuid, jsonb, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.media_admin_platform_configuration(uuid, bigint, uuid, jsonb, jsonb) TO service_role;

NOTIFY pgrst, 'reload schema';
COMMIT;
