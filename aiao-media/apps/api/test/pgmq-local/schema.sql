-- 仅由本地队列 PoC 装入一次性数据库。
CREATE SCHEMA queue_trial;
REVOKE ALL ON SCHEMA queue_trial FROM PUBLIC;
CREATE TABLE queue_trial.tasks (
  id uuid PRIMARY KEY,
  owner_id uuid NOT NULL REFERENCES auth.users(id),
  prompt text NOT NULL,
  revision integer NOT NULL DEFAULT 1,
  state text NOT NULL DEFAULT 'queued' CHECK (state IN ('queued','received','charged','failed','removing','deleted')),
  result_sha text,
  error_code text,
  failures integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  expires_at timestamptz NOT NULL DEFAULT now() + interval '24 hours'
);

CREATE FUNCTION public.create_generation_task(p_task uuid, p_prompt text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE t queue_trial.tasks;
BEGIN
  IF NOT media_private.account_enabled() OR auth.uid() IS NULL THEN RAISE insufficient_privilege; END IF;
  IF p_prompt IS NULL OR length(trim(p_prompt)) NOT BETWEEN 1 AND 2000 THEN RAISE invalid_parameter_value; END IF;
  INSERT INTO queue_trial.tasks(id, owner_id, prompt) VALUES(p_task, auth.uid(), p_prompt)
    ON CONFLICT (id) DO NOTHING;
  IF NOT FOUND THEN
    SELECT * INTO STRICT t FROM queue_trial.tasks WHERE id=p_task;
    IF t.owner_id<>auth.uid() OR t.prompt<>p_prompt THEN RAISE insufficient_privilege; END IF;
    RETURN p_task;
  END IF;
  PERFORM public.media_reserve_credits(auth.uid(), p_task, 1,
    encode(sha256(convert_to(p_prompt,'utf8')),'hex'), encode(sha256(convert_to(p_task::text,'utf8')),'hex'));
  PERFORM public.media_enqueue_generation_poc(p_task,1,'image-generation');
  RETURN p_task;
END $$;

CREATE FUNCTION public.queue_trial_status(p_task uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object('state',state,'error',error_code,'sha256',result_sha)
  FROM queue_trial.tasks
  WHERE id=p_task AND owner_id=auth.uid() AND media_private.account_enabled()
    AND state NOT IN ('removing','deleted') AND expires_at>now();
$$;

CREATE FUNCTION public.queue_trial_confirm(p_task uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE t queue_trial.tasks;
BEGIN
  SELECT * INTO STRICT t FROM queue_trial.tasks WHERE id=p_task AND owner_id=auth.uid()
    AND media_private.account_enabled() AND expires_at>now() FOR UPDATE;
  IF t.state='charged' THEN RETURN; END IF;
  IF t.state<>'received' OR NOT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id='queue-results'
    AND name=t.owner_id::text||'/'||t.id::text) THEN RAISE EXCEPTION 'Result unavailable'; END IF;
  PERFORM public.media_settle_credits(p_task,true);
  UPDATE queue_trial.tasks SET state='charged' WHERE id=p_task;
END $$;

CREATE FUNCTION public.queue_trial_delete(p_task uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE t queue_trial.tasks;
BEGIN
  SELECT * INTO STRICT t FROM queue_trial.tasks WHERE id=p_task AND owner_id=auth.uid()
    AND media_private.account_enabled() FOR UPDATE;
  IF t.state IN ('removing','deleted') THEN RETURN; END IF;
  IF t.state='queued' THEN RAISE EXCEPTION 'Task is running'; END IF;
  IF t.state<>'charged' THEN PERFORM public.media_settle_credits(t.id,false); END IF;
  UPDATE queue_trial.tasks SET state='removing' WHERE id=p_task;
END $$;

CREATE FUNCTION queue_trial.expire_results() RETURNS void
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE task queue_trial.tasks;
BEGIN
  FOR task IN SELECT * FROM queue_trial.tasks
    WHERE expires_at<=now() AND state IN ('received','charged','failed') FOR UPDATE SKIP LOCKED
  LOOP
    IF task.state='received' THEN PERFORM public.media_settle_credits(task.id,false); END IF;
    UPDATE queue_trial.tasks SET state='removing' WHERE id=task.id;
  END LOOP;
END $$;

CREATE FUNCTION public.queue_trial_can_read(object_name text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM queue_trial.tasks WHERE owner_id=auth.uid() AND media_private.account_enabled()
    AND state IN ('received','charged') AND expires_at>now() AND owner_id::text||'/'||id::text=object_name);
$$;
REVOKE ALL ON FUNCTION public.create_generation_task(uuid,text), public.queue_trial_status(uuid),
  public.queue_trial_confirm(uuid),public.queue_trial_delete(uuid),public.queue_trial_can_read(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.create_generation_task(uuid,text), public.queue_trial_status(uuid),
  public.queue_trial_confirm(uuid),public.queue_trial_delete(uuid),public.queue_trial_can_read(text) TO authenticated;
CREATE POLICY queue_trial_result ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id='queue-results' AND public.queue_trial_can_read(name));
NOTIFY pgrst,'reload schema';
