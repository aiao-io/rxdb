-- ============================================
-- 订单服务端优先（ADMIN-US-284，D-37）：订单与订单项只经服务端命令写入，按工作台分区，成员本机装只读副本
-- ============================================
-- - 两张登记了同步的业务表 public.admin_orders / public.admin_order_items，一对多，订单项以同工作台的复合外键指向订单并级联删除；
--   分区列 rxdb_bucket 是生成列，取工作台的作用域键 team:<团队>:app:<应用>（与授权函数、分区函数同口径）。
-- - 客户端只读：对登录角色只有按分区函数的读策略，没有任何写入路径；访客读不到（未分区的平台日志对任何登录账号可读，所以必须分区）。
-- - 写入是命令 public.admin_order_command(jsonb)：定义者权限，只授给登录角色，经 PostgREST 调用，按 rxdb_caller_grants() 判这个工作台的
--   edit，在普通事务里执行，平台的同步触发器照常记日志。一个命令整体生效或整体被拒（建单时一条订单项不合规，整张不生成）。
-- - 幂等键与发起人：每个操作在本机记下时就有幂等键与发起人（建库的身份）。服务端按幂等键去重，重发返回原回执；发起人不是调用者的
--   操作一律拒绝（换了账号，旧账号记下的操作不会以新账号生效，删除也一样）。
-- - 并发：改单与删除带着所基于的修订号，服务端上的订单已经变了就被拒、写明已被他人修改，不静默覆盖。
-- - 回执：生效与按规则被拒（云端已不存在、已被他人修改、不合规则）都以回执返回并记下（同一个幂等键重发得到同一份回执）；没有编辑权、
--   发起人不是调用者以权限错误报出，不记回执。
-- 订单管理（ADMIN-US-287）同在本迁移里：状态（待处理、已确认、已完成、已取消）与处理备注、来源（成员建的、用户下的）与下单人，
-- 状态按状态机裁决；用户下的订单（来源 customer）明细与金额不可改，只有已取消的才能删除且要 manage；成员的命令不接受来源与下单人。
-- 命令函数只有这一处定义：全量重跑到任何一个文件，都不会出现「成员能改用户订单」的旧版本。用户订单的副本（ADMIN-US-286）经
-- admin_private.order_changed() 跟着变，这里先给出空的版本，由 ADMIN-US-286 的迁移覆盖。
-- 日志登记经 ADMIN-US-281 的辅助步骤，重复执行不重写已有日志。可重复执行。
BEGIN;

CREATE TABLE IF NOT EXISTS public.admin_orders (
  id uuid PRIMARY KEY,
  "teamId" text NOT NULL,
  "appId" text NOT NULL,
  number varchar NOT NULL,
  amount numeric(12, 2) NOT NULL DEFAULT 0 CHECK (amount >= 0),
  revision integer NOT NULL DEFAULT 1,
  status varchar NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  note text CHECK (note IS NULL OR pg_catalog.char_length(note) <= 500),
  source varchar NOT NULL DEFAULT 'member' CHECK (source IN ('member', 'customer')),
  "customerId" uuid,
  "customerEmail" varchar,
  "placedAt" timestamptz(3) NOT NULL DEFAULT now(),
  "createdAt" timestamptz(3) NOT NULL DEFAULT now(),
  "updatedAt" timestamptz(3) NOT NULL DEFAULT now(),
  "createdBy" varchar,
  "updatedBy" varchar,
  rxdb_bucket text GENERATED ALWAYS AS ('team:' || "teamId" || ':app:' || "appId") STORED,
  CONSTRAINT admin_orders_workspace_id UNIQUE ("teamId", "appId", id),
  CONSTRAINT admin_orders_customer CHECK ((source = 'customer') = ("customerId" IS NOT NULL)),
  CONSTRAINT admin_orders_workspace_fkey FOREIGN KEY ("teamId", "appId")
    REFERENCES admin_private.workspaces (team_id, app_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS admin_orders_bucket ON public.admin_orders (rxdb_bucket);

CREATE TABLE IF NOT EXISTS public.admin_order_items (
  id uuid PRIMARY KEY,
  "teamId" text NOT NULL,
  "appId" text NOT NULL,
  "orderId" uuid NOT NULL,
  name varchar NOT NULL,
  "unitPrice" numeric(12, 2) NOT NULL CHECK ("unitPrice" >= 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  "createdAt" timestamptz(3) NOT NULL DEFAULT now(),
  "updatedAt" timestamptz(3) NOT NULL DEFAULT now(),
  "createdBy" varchar,
  "updatedBy" varchar,
  rxdb_bucket text GENERATED ALWAYS AS ('team:' || "teamId" || ':app:' || "appId") STORED,
  -- 订单项与所属订单同属一个工作台（AC#21）：只按记录标识建外键的话，一个工作台的订单项可以挂到另一个工作台的订单上
  CONSTRAINT admin_order_items_order_fkey FOREIGN KEY ("teamId", "appId", "orderId")
    REFERENCES public.admin_orders ("teamId", "appId", id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS admin_order_items_order ON public.admin_order_items ("orderId");
CREATE INDEX IF NOT EXISTS admin_order_items_bucket ON public.admin_order_items (rxdb_bucket);

-- 工作台归属不能修改（AC#21）：命令不接受，数据库再兜一层
CREATE OR REPLACE FUNCTION admin_private.order_workspace_immutable()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW."teamId" IS DISTINCT FROM OLD."teamId" OR NEW."appId" IS DISTINCT FROM OLD."appId" THEN
    RAISE EXCEPTION 'order workspace cannot change' USING ERRCODE = 'ZA284', DETAIL = 'invalid';
  END IF;
  RETURN NEW;
END
$$;
REVOKE ALL ON FUNCTION admin_private.order_workspace_immutable() FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE TRIGGER admin_orders_workspace_immutable BEFORE UPDATE ON public.admin_orders
  FOR EACH ROW EXECUTE FUNCTION admin_private.order_workspace_immutable();
CREATE OR REPLACE TRIGGER admin_order_items_workspace_immutable BEFORE UPDATE ON public.admin_order_items
  FOR EACH ROW EXECUTE FUNCTION admin_private.order_workspace_immutable();

-- 客户端只读：按分区函数读，没有写策略
DO $$
DECLARE
  v_table text;
BEGIN
  FOREACH v_table IN ARRAY ARRAY['admin_orders', 'admin_order_items'] LOOP
    EXECUTE pg_catalog.format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', v_table);
    IF EXISTS (
      SELECT 1 FROM pg_catalog.pg_policies WHERE schemaname = 'public' AND tablename = v_table AND policyname = v_table || '_read'
    ) THEN
      EXECUTE pg_catalog.format(
        'ALTER POLICY %I ON public.%I TO authenticated USING (rxdb_bucket = ANY ((SELECT public.rxdb_caller_buckets())::text[]))',
        v_table || '_read', v_table
      );
    ELSE
      EXECUTE pg_catalog.format(
        'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (rxdb_bucket = ANY ((SELECT public.rxdb_caller_buckets())::text[]))',
        v_table || '_read', v_table
      );
    END IF;
    EXECUTE pg_catalog.format('REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated', v_table);
    EXECUTE pg_catalog.format('GRANT SELECT ON public.%I TO authenticated', v_table);
  END LOOP;
END $$;
SELECT admin_private.ensure_sync_registration('admin_orders', 'AdminOrder');
SELECT admin_private.ensure_sync_registration('admin_order_items', 'AdminOrderItem');

-- 回执：同一个幂等键只生效一次，重发返回原回执
CREATE TABLE IF NOT EXISTS admin_private.order_receipts (
  key uuid PRIMARY KEY,
  team_id text NOT NULL,
  app_id text NOT NULL,
  user_id text NOT NULL,
  receipt jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE admin_private.order_receipts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON admin_private.order_receipts FROM PUBLIC, anon, authenticated;

-- 上限（AC#23 的夹具可以调低）：一张订单的订单项行数与单行数量
CREATE TABLE IF NOT EXISTS admin_private.order_limits (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  max_items integer NOT NULL DEFAULT 20 CHECK (max_items > 0),
  max_quantity integer NOT NULL DEFAULT 999 CHECK (max_quantity > 0)
);
INSERT INTO admin_private.order_limits (singleton) VALUES (true) ON CONFLICT (singleton) DO NOTHING;
ALTER TABLE admin_private.order_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON admin_private.order_limits FROM PUBLIC, anon, authenticated;

-- 按规则拒绝：以 SQLSTATE ZA284 报出，DETAIL 是原因（not_found、stale、invalid、state、exists），HINT 是给人看的说明
CREATE OR REPLACE FUNCTION admin_private.order_reject(p_reason text, p_message text)
RETURNS void LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  RAISE EXCEPTION 'order operation rejected: %', p_reason USING ERRCODE = 'ZA284', DETAIL = p_reason, HINT = p_message;
END
$$;
REVOKE ALL ON FUNCTION admin_private.order_reject(text, text) FROM PUBLIC, anon, authenticated;

-- 订单项的校验：每一条都合规才返回，否则指出是哪一条
CREATE OR REPLACE FUNCTION admin_private.order_check_items(p_items jsonb)
RETURNS void LANGUAGE plpgsql STABLE SET search_path = '' AS $$
DECLARE
  v_limits admin_private.order_limits%ROWTYPE;
  v_item jsonb;
  v_index integer := 0;
  v_quantity numeric;
  v_price numeric;
BEGIN
  SELECT * INTO v_limits FROM admin_private.order_limits WHERE singleton;
  IF pg_catalog.jsonb_typeof(p_items) <> 'array' THEN
    PERFORM admin_private.order_reject('invalid', '订单项格式不对');
  END IF;
  FOR v_item IN SELECT value FROM pg_catalog.jsonb_array_elements(p_items) LOOP
    v_index := v_index + 1;
    IF v_item ->> 'id' IS NULL OR v_item ->> 'id' !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
      PERFORM admin_private.order_reject('invalid', pg_catalog.format('第 %s 条订单项的标识不对', v_index));
    END IF;
    IF COALESCE(pg_catalog.btrim(v_item ->> 'name'), '') = '' THEN
      PERFORM admin_private.order_reject('invalid', pg_catalog.format('第 %s 条订单项缺少品名', v_index));
    END IF;
    v_price := CASE WHEN pg_catalog.jsonb_typeof(v_item -> 'unitPrice') = 'number' THEN (v_item ->> 'unitPrice')::numeric END;
    IF v_price IS NULL OR v_price < 0 THEN
      PERFORM admin_private.order_reject('invalid', pg_catalog.format('第 %s 条订单项（%s）的单价不对', v_index, v_item ->> 'name'));
    END IF;
    v_quantity := CASE WHEN pg_catalog.jsonb_typeof(v_item -> 'quantity') = 'number' THEN (v_item ->> 'quantity')::numeric END;
    IF v_quantity IS NULL OR v_quantity <> pg_catalog.trunc(v_quantity) OR v_quantity < 1 OR v_quantity > v_limits.max_quantity THEN
      PERFORM admin_private.order_reject(
        'invalid',
        pg_catalog.format('第 %s 条订单项（%s）的数量要在 1～%s 之间', v_index, v_item ->> 'name', v_limits.max_quantity)
      );
    END IF;
  END LOOP;
  IF v_index > v_limits.max_items THEN
    PERFORM admin_private.order_reject('invalid', pg_catalog.format('一张订单至多 %s 条订单项', v_limits.max_items));
  END IF;
END
$$;
REVOKE ALL ON FUNCTION admin_private.order_check_items(jsonb) FROM PUBLIC, anon, authenticated;

-- 订单变化之后的钩子：用户订单的副本由 ADMIN-US-286 的迁移覆盖这个函数来维护；订单已删除时以标识调用
CREATE OR REPLACE FUNCTION admin_private.order_changed(p_order_id uuid)
RETURNS void LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  RETURN;
END
$$;
REVOKE ALL ON FUNCTION admin_private.order_changed(uuid) FROM PUBLIC, anon, authenticated;

-- 一个命令的业务部分：在调用方的子事务里执行，按规则拒绝时抛 ZA284，整体回滚
CREATE OR REPLACE FUNCTION admin_private.order_apply(p_command jsonb, p_user text, p_permissions text[])
RETURNS jsonb LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  v_type text := p_command ->> 'type';
  v_team text := p_command ->> 'teamId';
  v_app text := p_command ->> 'appId';
  v_order public.admin_orders%ROWTYPE;
  v_fields jsonb;
  v_items jsonb;
  v_id uuid;
  v_amount numeric;
  v_note text := p_command ->> 'note';
  v_next text;
BEGIN
  IF v_note IS NOT NULL AND pg_catalog.char_length(v_note) > 500 THEN
    PERFORM admin_private.order_reject('invalid', '处理备注至多 500 个字');
  END IF;
  IF v_type = 'create' THEN
    v_fields := COALESCE(p_command -> 'order', '{}'::jsonb);
    IF v_fields ->> 'id' IS NULL OR v_fields ->> 'id' !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
      PERFORM admin_private.order_reject('invalid', '订单的标识不对');
    END IF;
    IF EXISTS (SELECT 1 FROM pg_catalog.jsonb_object_keys(v_fields) AS k WHERE k NOT IN ('id', 'number', 'amount')) THEN
      PERFORM admin_private.order_reject('invalid', '建单只接受订单号与金额');
    END IF;
    IF COALESCE(pg_catalog.btrim(v_fields ->> 'number'), '') = '' THEN
      PERFORM admin_private.order_reject('invalid', '订单号不能为空');
    END IF;
    v_amount := CASE WHEN pg_catalog.jsonb_typeof(v_fields -> 'amount') = 'number' THEN (v_fields ->> 'amount')::numeric ELSE 0 END;
    IF v_amount < 0 THEN
      PERFORM admin_private.order_reject('invalid', '金额不能为负');
    END IF;
    v_id := (v_fields ->> 'id')::uuid;
    IF EXISTS (SELECT 1 FROM public.admin_orders o WHERE o.id = v_id) THEN
      PERFORM admin_private.order_reject('exists', '这张订单已经存在');
    END IF;
    v_items := COALESCE(p_command -> 'items', '[]'::jsonb);
    PERFORM admin_private.order_check_items(v_items);
    INSERT INTO public.admin_orders (id, "teamId", "appId", number, amount, "createdBy", "updatedBy")
    VALUES (v_id, v_team, v_app, v_fields ->> 'number', v_amount, p_user, p_user)
    RETURNING * INTO v_order;
    INSERT INTO public.admin_order_items (id, "teamId", "appId", "orderId", name, "unitPrice", quantity, "createdBy", "updatedBy")
    SELECT (i ->> 'id')::uuid, v_team, v_app, v_id, i ->> 'name', (i ->> 'unitPrice')::numeric, (i ->> 'quantity')::integer, p_user, p_user
    FROM pg_catalog.jsonb_array_elements(v_items) AS i;
    PERFORM admin_private.order_changed(v_id);
    RETURN pg_catalog.jsonb_build_object('orderId', v_id, 'revision', v_order.revision);
  END IF;

  IF v_type NOT IN ('update', 'delete', 'confirm', 'complete', 'cancel', 'note') THEN
    PERFORM admin_private.order_reject('invalid', '不认识的订单操作');
  END IF;
  SELECT * INTO v_order FROM public.admin_orders o
  WHERE o.id = (p_command ->> 'orderId')::uuid AND o."teamId" = v_team AND o."appId" = v_app
  FOR UPDATE;
  IF NOT FOUND THEN
    PERFORM admin_private.order_reject('not_found', '云端已不存在这张订单');
  END IF;

  -- 状态与处理备注（ADMIN-US-287）：按状态机裁决，不看修订号；两人同时处理时先到的生效，后到的按状态规则被拒
  IF v_type IN ('confirm', 'complete', 'cancel', 'note') THEN
    v_next := CASE v_type
      WHEN 'confirm' THEN CASE WHEN v_order.status = 'pending' THEN 'confirmed' END
      WHEN 'complete' THEN CASE WHEN v_order.status = 'confirmed' THEN 'completed' END
      WHEN 'cancel' THEN CASE WHEN v_order.status IN ('pending', 'confirmed') THEN 'cancelled' END
      ELSE CASE WHEN v_order.status IN ('pending', 'confirmed') THEN v_order.status END
    END;
    IF v_next IS NULL THEN
      PERFORM admin_private.order_reject('state', CASE v_type
        WHEN 'confirm' THEN '只有待处理的订单能确认'
        WHEN 'complete' THEN '只有已确认的订单能完成'
        WHEN 'cancel' THEN '只有待处理与已确认的订单能取消'
        ELSE '已完成与已取消的订单不能再改' END);
    END IF;
    UPDATE public.admin_orders o SET
      status = v_next,
      note = CASE WHEN p_command ? 'note' THEN NULLIF(pg_catalog.btrim(v_note), '') ELSE o.note END,
      revision = o.revision + 1,
      "updatedBy" = p_user
    WHERE o.id = v_order.id
    RETURNING * INTO v_order;
    PERFORM admin_private.order_changed(v_order.id);
    RETURN pg_catalog.jsonb_build_object('orderId', v_order.id, 'revision', v_order.revision, 'orderStatus', v_order.status);
  END IF;

  IF v_order.revision IS DISTINCT FROM (p_command ->> 'baseRevision')::integer THEN
    PERFORM admin_private.order_reject('stale', '这张订单已被他人修改');
  END IF;

  IF v_type = 'delete' THEN
    -- 用户下的订单：只有已取消的才能删除，且要 manage（垃圾订单的清理出路，ADMIN-US-287 AC#15）
    IF v_order.source = 'customer' AND v_order.status <> 'cancelled' THEN
      PERFORM admin_private.order_reject('state', '用户下的订单只有已取消的才能删除');
    END IF;
    IF v_order.source = 'customer' AND NOT ('manage' = ANY (p_permissions)) THEN
      PERFORM admin_private.order_reject('forbidden', '删除用户下的订单要有成员管理权限');
    END IF;
    DELETE FROM public.admin_orders o WHERE o.id = v_order.id;
    PERFORM admin_private.order_changed(v_order.id);
    RETURN pg_catalog.jsonb_build_object('orderId', v_order.id);
  END IF;

  -- 用户下的订单：明细与金额不可改，订单号、来源、下单人与下单时间也不可改（ADMIN-US-287 AC#5、AC#14）
  IF v_order.source = 'customer' THEN
    PERFORM admin_private.order_reject('invalid', '用户下的订单明细与金额不可改');
  END IF;

  -- 改单：订单的字段与订单项（新增或修改、删除）
  v_fields := COALESCE(p_command -> 'order', '{}'::jsonb);
  IF EXISTS (SELECT 1 FROM pg_catalog.jsonb_object_keys(v_fields) AS k WHERE k NOT IN ('number', 'amount')) THEN
    PERFORM admin_private.order_reject('invalid', '改单只能改订单号与金额；工作台归属不能修改');
  END IF;
  IF v_fields ? 'number' AND COALESCE(pg_catalog.btrim(v_fields ->> 'number'), '') = '' THEN
    PERFORM admin_private.order_reject('invalid', '订单号不能为空');
  END IF;
  IF v_fields ? 'amount' AND (pg_catalog.jsonb_typeof(v_fields -> 'amount') <> 'number' OR (v_fields ->> 'amount')::numeric < 0) THEN
    PERFORM admin_private.order_reject('invalid', '金额不能为负');
  END IF;
  v_items := COALESCE(p_command -> 'items', '{}'::jsonb);
  PERFORM admin_private.order_check_items(COALESCE(v_items -> 'upsert', '[]'::jsonb));
  -- 改到的订单项要么是新的，要么就属于这张订单
  IF EXISTS (
    SELECT 1 FROM pg_catalog.jsonb_array_elements(COALESCE(v_items -> 'upsert', '[]'::jsonb)) AS i
    JOIN public.admin_order_items x ON x.id = (i ->> 'id')::uuid
    WHERE x."orderId" <> v_order.id OR x."teamId" <> v_team OR x."appId" <> v_app
  ) OR EXISTS (
    SELECT 1 FROM pg_catalog.jsonb_array_elements(COALESCE(v_items -> 'upsert', '[]'::jsonb)) AS i
    WHERE i ? 'orderId' AND i ->> 'orderId' IS DISTINCT FROM v_order.id::text
  ) THEN
    PERFORM admin_private.order_reject('invalid', '订单项只能挂在它所属的订单上');
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_catalog.jsonb_array_elements_text(COALESCE(v_items -> 'delete', '[]'::jsonb)) AS d(id)
    WHERE NOT EXISTS (SELECT 1 FROM public.admin_order_items x WHERE x.id = d.id::uuid AND x."orderId" = v_order.id)
  ) THEN
    PERFORM admin_private.order_reject('not_found', '要删除的订单项云端已不存在');
  END IF;
  UPDATE public.admin_orders o SET
    number = COALESCE(v_fields ->> 'number', o.number),
    amount = COALESCE((v_fields ->> 'amount')::numeric, o.amount),
    revision = o.revision + 1,
    "updatedBy" = p_user
  WHERE o.id = v_order.id
  RETURNING * INTO v_order;
  DELETE FROM public.admin_order_items x
  WHERE x."orderId" = v_order.id AND x.id IN (
    SELECT d.id::uuid FROM pg_catalog.jsonb_array_elements_text(COALESCE(v_items -> 'delete', '[]'::jsonb)) AS d(id)
  );
  INSERT INTO public.admin_order_items AS x (id, "teamId", "appId", "orderId", name, "unitPrice", quantity, "createdBy", "updatedBy")
  SELECT (i ->> 'id')::uuid, v_team, v_app, v_order.id, i ->> 'name', (i ->> 'unitPrice')::numeric, (i ->> 'quantity')::integer, p_user, p_user
  FROM pg_catalog.jsonb_array_elements(COALESCE(v_items -> 'upsert', '[]'::jsonb)) AS i
  ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, "unitPrice" = EXCLUDED."unitPrice", quantity = EXCLUDED.quantity,
    "updatedBy" = EXCLUDED."updatedBy"
  WHERE (x.name, x."unitPrice", x.quantity) IS DISTINCT FROM (EXCLUDED.name, EXCLUDED."unitPrice", EXCLUDED.quantity);
  -- 订单项的数量受上限约束：改完之后整张再数一次
  IF (SELECT pg_catalog.count(*) FROM public.admin_order_items x WHERE x."orderId" = v_order.id)
     > (SELECT l.max_items FROM admin_private.order_limits l WHERE l.singleton) THEN
    PERFORM admin_private.order_reject('invalid', pg_catalog.format('一张订单至多 %s 条订单项', (SELECT l.max_items FROM admin_private.order_limits l WHERE l.singleton)));
  END IF;
  PERFORM admin_private.order_changed(v_order.id);
  RETURN pg_catalog.jsonb_build_object('orderId', v_order.id, 'revision', v_order.revision);
END
$$;
REVOKE ALL ON FUNCTION admin_private.order_apply(jsonb, text, text[]) FROM PUBLIC, anon, authenticated;

-- 订单命令的入口：发起人、幂等、权限，然后在子事务里执行业务部分
CREATE OR REPLACE FUNCTION public.admin_order_command(p_command jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_user text := auth.uid()::text;
  v_key uuid;
  v_team text := p_command ->> 'teamId';
  v_app text := p_command ->> 'appId';
  v_prior admin_private.order_receipts%ROWTYPE;
  v_result jsonb;
  v_receipt jsonb;
  v_reason text;
  v_message text;
  v_permissions text[];
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'order operations need a signed-in caller' USING ERRCODE = '42501', DETAIL = 'unauthenticated';
  END IF;
  IF p_command ->> 'key' IS NULL OR p_command ->> 'key' !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    RAISE EXCEPTION 'order operation needs an idempotency key' USING ERRCODE = '22023', DETAIL = 'invalid';
  END IF;
  v_key := (p_command ->> 'key')::uuid;
  -- 发起人就是调用者才接受（AC#5、AC#17）：换号之后旧账号记下的操作，删除也一样，一律拒绝，不记回执
  IF p_command ->> 'initiator' IS DISTINCT FROM v_user THEN
    RAISE EXCEPTION 'order operation initiator is not the caller' USING ERRCODE = '42501', DETAIL = 'initiator';
  END IF;
  SELECT * INTO v_prior FROM admin_private.order_receipts r WHERE r.key = v_key;
  IF FOUND THEN
    IF v_prior.user_id <> v_user THEN
      RAISE EXCEPTION 'order operation initiator is not the caller' USING ERRCODE = '42501', DETAIL = 'initiator';
    END IF;
    RETURN v_prior.receipt;
  END IF;
  SELECT g.permissions INTO v_permissions FROM public.rxdb_caller_grants() g WHERE g.scope = 'team:' || v_team || ':app:' || v_app;
  IF v_team IS NULL OR v_app IS NULL OR v_permissions IS NULL OR NOT ('edit' = ANY (v_permissions)) THEN
    RAISE EXCEPTION 'order operations need edit permission in this workspace' USING ERRCODE = '42501', DETAIL = 'forbidden';
  END IF;
  BEGIN
    v_result := admin_private.order_apply(p_command, v_user, v_permissions);
    v_receipt := pg_catalog.jsonb_build_object('key', v_key, 'type', p_command ->> 'type', 'status', 'applied') || v_result;
  EXCEPTION WHEN SQLSTATE 'ZA284' THEN
    GET STACKED DIAGNOSTICS v_reason = PG_EXCEPTION_DETAIL, v_message = PG_EXCEPTION_HINT;
    v_receipt := pg_catalog.jsonb_build_object(
      'key', v_key, 'type', p_command ->> 'type', 'status', 'rejected', 'reason', v_reason, 'message', v_message,
      'orderId', COALESCE(p_command ->> 'orderId', p_command -> 'order' ->> 'id')
    );
  END;
  INSERT INTO admin_private.order_receipts (key, team_id, app_id, user_id, receipt) VALUES (v_key, v_team, v_app, v_user, v_receipt);
  RETURN v_receipt;
END
$$;
REVOKE ALL ON FUNCTION public.admin_order_command(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_order_command(jsonb) TO authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
