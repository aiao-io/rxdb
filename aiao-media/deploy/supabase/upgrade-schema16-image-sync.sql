-- MEDIA-US-305。用于已有 aiao-media schema 16 的首次升级。请在正式项目 SQL Editor 整段运行。
-- 若前置检查或加锁失败，本事务全部回滚。已有对象由管理员核对后处理。
-- 停在 schema 16 的库里平台对象还是改名前的 rxdb_* 旧名，本脚本按旧名断言与建对象，刻意不改成新名；
-- 跑完之后按安装页的顺序升到 29，再执行 030（rx-rename）把旧名改成新名，见 deploy/supabase/platform-services.md。
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL search_path = pg_catalog, pg_temp;

DO $check$
BEGIN
    IF obj_description(to_regnamespace('media_private'), 'pg_namespace') IS DISTINCT FROM 'aiao-media schema 16'
       OR to_regclass('public.media_sync_records') IS NULL
       OR to_regclass('public.media_file_records') IS NULL
       OR to_regclass('public.rxdb_change') IS NULL
       OR to_regprocedure('public.rxdb_mutations(jsonb,jsonb,jsonb,boolean,jsonb,boolean)') IS NULL
       OR to_regprocedure('public.rxdb_pull_changes(integer,integer,text,text,text,jsonb)') IS NULL
       OR to_regprocedure('public.rxdb_server_version()') IS NULL THEN
        RAISE EXCEPTION 'MEDIA-US-305: expected aiao-media schema 16 and its legacy sync functions';
    END IF;
END;
$check$;

LOCK TABLE public.rxdb_change IN ACCESS EXCLUSIVE MODE;

DO $check$
BEGIN
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.rxdb_change'::regclass)
       OR ARRAY(SELECT policyname::text FROM pg_policies
                WHERE schemaname = 'public' AND tablename = 'rxdb_change') <> ARRAY['media_owned_changes']
       OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.media_sync_records'::regclass) THEN
        RAISE EXCEPTION 'MEDIA-US-305: unexpected media row security, verify policies before upgrading';
    END IF;
    IF to_regclass('public.rxdb_backend') IS NOT NULL OR to_regclass('public.rxdb_sync_entity') IS NOT NULL
       OR EXISTS (SELECT FROM pg_attribute WHERE attrelid = 'public.rxdb_change'::regclass
                  AND attname = 'bucket' AND NOT attisdropped)
       OR EXISTS (SELECT FROM pg_attribute WHERE attrelid = 'public.media_sync_records'::regclass
                  AND attname = 'rxdb_bucket' AND NOT attisdropped) THEN
        RAISE EXCEPTION 'MEDIA-US-305: already applied or non-baseline sync layout; verify existing objects';
    END IF;
    IF ARRAY(SELECT tgname::text FROM pg_trigger WHERE tgrelid = 'public.rxdb_change'::regclass
             AND NOT tgisinternal) <> ARRAY['update_rxdb_change_updated_at'] THEN
        RAISE EXCEPTION 'MEDIA-US-305: unexpected triggers on public.rxdb_change';
    END IF;
END;
$check$;

-- 现有同步游标需要一个稳定的数据库标识。
CREATE TABLE public.rxdb_backend (
    singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
    id uuid NOT NULL DEFAULT pg_catalog.gen_random_uuid(),
    "createdAt" timestamptz(3) NOT NULL DEFAULT now()
);
ALTER TABLE public.rxdb_backend ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.rxdb_backend FROM PUBLIC, anon, authenticated, service_role;
INSERT INTO public.rxdb_backend DEFAULT VALUES;

CREATE FUNCTION public.rxdb_backend_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, pg_temp
AS $$
    SELECT id FROM public.rxdb_backend WHERE singleton
$$;

CREATE FUNCTION public.rxdb_change_serialize_append()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, pg_temp
AS $$
BEGIN
    PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('rxdb'), pg_catalog.hashtext('rxdb_change:append'));
    RETURN NULL;
END;
$$;

CREATE TRIGGER rxdb_change_serialize_append
BEFORE INSERT ON public.rxdb_change
FOR EACH STATEMENT EXECUTE FUNCTION public.rxdb_change_serialize_append();

CREATE FUNCTION public.rxdb_rotate_backend_id()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, pg_temp
AS $$
BEGIN
    UPDATE public.rxdb_backend
    SET id = pg_catalog.gen_random_uuid(), "createdAt" = pg_catalog.now()
    WHERE singleton;
    RETURN NULL;
END;
$$;

CREATE TRIGGER rxdb_change_rotate_backend_id
AFTER TRUNCATE ON public.rxdb_change
FOR EACH STATEMENT EXECUTE FUNCTION public.rxdb_rotate_backend_id();

-- 桌面适配器按 bucket IS NULL 读取现有媒体日志。
ALTER TABLE public.rxdb_change ADD COLUMN bucket varchar;
CREATE TABLE public.rxdb_sync_entity (
    namespace varchar NOT NULL,
    entity varchar NOT NULL,
    "tableName" varchar NOT NULL,
    "bucketColumn" varchar,
    "createdAt" timestamptz(3) NOT NULL DEFAULT now(),
    "updatedAt" timestamptz(3) NOT NULL DEFAULT now(),
    PRIMARY KEY (namespace, entity)
);
ALTER TABLE public.rxdb_sync_entity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.rxdb_sync_entity FROM PUBLIC, anon, authenticated, service_role;
INSERT INTO public.rxdb_sync_entity (namespace, entity, "tableName", "bucketColumn")
VALUES ('public', 'MediaSyncRecord', 'media_sync_records', NULL);

CREATE FUNCTION public.rxdb_caller_buckets()
RETURNS text[]
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = pg_catalog, pg_temp
AS $$
    SELECT CASE
        WHEN auth.uid() IS NULL THEN ARRAY['public']::text[]
        ELSE ARRAY['public', 'user:' || auth.uid()::text]::text[]
    END
$$;

CREATE FUNCTION public.rxdb_entity_sync_info(
    p_namespace text,
    p_entity text
)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, pg_temp
AS $$
    SELECT COALESCE(
        (
            SELECT pg_catalog.jsonb_build_object(
                'namespace', namespace,
                'entity', entity,
                'tableName', "tableName",
                'bucketed', "bucketColumn" IS NOT NULL
            )
            FROM public.rxdb_sync_entity
            WHERE namespace = p_namespace AND entity = p_entity
        ),
        pg_catalog.jsonb_build_object(
            'namespace', p_namespace,
            'entity', p_entity,
            'tableName', NULL,
            'bucketed', false
        )
    )
$$;

CREATE FUNCTION public.rxdb_entity_sync_infos(p_entities jsonb)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = pg_catalog, pg_temp
AS $$
    SELECT COALESCE(
        pg_catalog.jsonb_agg(
            public.rxdb_entity_sync_info(requested.item->>'namespace', requested.item->>'entity')
            ORDER BY requested.position
        ),
        '[]'::jsonb
    )
    FROM pg_catalog.jsonb_array_elements(p_entities) WITH ORDINALITY AS requested(item, position)
$$;

CREATE FUNCTION public.rxdb_pending_change_counts(
    p_probes jsonb,
    p_branch_ids text[] DEFAULT NULL
)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = pg_catalog, pg_temp
AS $$
    SELECT COALESCE(pg_catalog.jsonb_agg(pending.count ORDER BY probe.position), '[]'::jsonb)
    FROM pg_catalog.jsonb_array_elements(p_probes) WITH ORDINALITY AS probe(item, position)
    CROSS JOIN LATERAL (
        SELECT ARRAY(
            SELECT pg_catalog.jsonb_array_elements_text(COALESCE(probe.item->'excludeIds', '[]'::jsonb))::integer
        ) AS ids
    ) AS excluded
    CROSS JOIN LATERAL (
        SELECT pg_catalog.count(*)::integer AS count
        FROM public.rxdb_change AS change
        WHERE change.namespace = probe.item->>'namespace'
          AND change.entity = probe.item->>'entity'
          AND change.bucket IS NOT DISTINCT FROM (probe.item->>'bucket')
          AND change.id > (probe.item->>'afterId')::integer
          AND (p_branch_ids IS NULL OR change."branchId" = ANY(p_branch_ids))
          AND change.id <> ALL (excluded.ids)
    ) AS pending
$$;

REVOKE ALL ON FUNCTION
    public.rxdb_rotate_backend_id(), public.rxdb_change_serialize_append(),
    public.rxdb_backend_id(), public.rxdb_caller_buckets(),
    public.rxdb_entity_sync_info(text,text), public.rxdb_entity_sync_infos(jsonb),
    public.rxdb_pending_change_counts(jsonb,text[])
FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION
    public.rxdb_backend_id(), public.rxdb_caller_buckets(),
    public.rxdb_entity_sync_info(text,text), public.rxdb_entity_sync_infos(jsonb),
    public.rxdb_pending_change_counts(jsonb,text[])
TO authenticated, service_role;

NOTIFY pgrst, 'reload schema';
COMMIT;
