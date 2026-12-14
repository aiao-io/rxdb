-- MEDIA-US-305。升级成功后在同一 Supabase SQL Editor 运行，返回一行。
-- 校验的是 schema 16 一次性升级之后的库，平台对象仍是改名前的 rxdb_* 旧名（030-rx-rename-upgrade.sql 之前），这里刻意保留旧名。
WITH client_functions(signature) AS (
  VALUES ('public.rxdb_backend_id()'), ('public.rxdb_caller_buckets()'),
         ('public.rxdb_entity_sync_info(text,text)'), ('public.rxdb_entity_sync_infos(jsonb)'),
         ('public.rxdb_pending_change_counts(jsonb,text[])')
)
SELECT
  obj_description(to_regnamespace('media_private'), 'pg_namespace') AS app_schema,
  public.rxdb_backend_id() AS backend_id,
  (SELECT count(*) = 1 FROM public.rxdb_backend) AS singleton_ok,
  (SELECT bool_and(coalesce(has_function_privilege('authenticated', to_regprocedure(signature), 'EXECUTE'), false))
     FROM client_functions) AS client_rpcs_ok,
  public.rxdb_entity_sync_infos('[{"namespace":"public","entity":"MediaSyncRecord"}]'::jsonb)
    = '[{"namespace":"public","entity":"MediaSyncRecord","tableName":"media_sync_records","bucketed":false}]'::jsonb
    AS media_mapping_ok,
  EXISTS (SELECT FROM pg_attribute
          WHERE attrelid = 'public.rxdb_change'::regclass AND attname = 'bucket'
            AND atttypid = 'varchar'::regtype AND NOT attnotnull AND NOT atthasdef AND NOT attisdropped)
    AS log_column_ok,
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.rxdb_change'::regclass)
    AND ARRAY(SELECT policyname::text FROM pg_policies
              WHERE schemaname = 'public' AND tablename = 'rxdb_change') = ARRAY['media_owned_changes']
    AS log_rls_ok,
  (SELECT count(*) = 2 FROM pg_trigger WHERE tgrelid = 'public.rxdb_change'::regclass
     AND tgname IN ('rxdb_change_serialize_append','rxdb_change_rotate_backend_id')
     AND tgenabled IN ('O','A')) AS triggers_ok,
  EXISTS (SELECT FROM pg_publication_tables WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public' AND tablename = 'rxdb_change') AS legacy_web_publication_ok;
