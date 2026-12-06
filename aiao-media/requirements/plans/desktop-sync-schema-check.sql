-- MEDIA-US-305：读取产品版本、同步日志结构、访问策略和 RPC 签名。
SELECT
  obj_description(to_regnamespace('media_private'), 'pg_namespace') AS app_schema,
  to_regclass('public.media_sync_records') AS sync_records,
  to_regclass('public.media_file_records') AS file_records,
  to_regclass('public.rxdb_change') AS change_log,
  (SELECT relrowsecurity FROM pg_class WHERE oid = to_regclass('public.rxdb_change')) AS log_rls,
  ARRAY(
    SELECT attname FROM pg_attribute
    WHERE attrelid = to_regclass('public.rxdb_change') AND attnum > 0 AND NOT attisdropped
    ORDER BY attnum
  ) AS log_columns,
  ARRAY(
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'rxdb_change' ORDER BY policyname
  ) AS log_policies,
  ARRAY(
    SELECT tgname FROM pg_trigger
    WHERE tgrelid = to_regclass('public.rxdb_change') AND NOT tgisinternal ORDER BY tgname
  ) AS log_triggers,
  ARRAY(
    SELECT p.oid::regprocedure::text FROM pg_proc p
    WHERE p.pronamespace = 'public'::regnamespace AND p.proname IN (
      'rxdb_server_version', 'rxdb_rotate_backend_id', 'rxdb_pull_changes', 'rxdb_mutations',
      'rxdb_caller_buckets', 'rxdb_caller_grants', 'rxdb_entity_sync_info', 'rxdb_entity_sync_infos',
      'rxdb_pending_change_counts', 'rxdb_bucket_snapshot_point', 'rxdb_pull_bucket_snapshot',
      'rxdb_pull_bucket_changes'
    ) ORDER BY 1
  ) AS sync_functions;
