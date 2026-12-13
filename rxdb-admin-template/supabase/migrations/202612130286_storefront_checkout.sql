-- ============================================
-- 用户端下单与我的订单（ADMIN-US-286，D-37）：结算与取消是服务端命令，订单进工作台由成员处理，结果经订单副本回到用户端
-- ============================================
-- - 下单 public.storefront_place_order(jsonb)：定义者权限，只授给登录角色，经 PostgREST。校验：登录且邮箱已验证、发起人就是调用者、
--   每件商品当前在公开投影里、提交的单价等于当前的公开售价、数量与明细行数、这个账号待处理的订单数与最近 24 小时的下单次数都在上限
--   之内。全部通过才生成：工作台的订单与订单项（部署的那一个工作台的分区，来源 customer，下单人与脱敏邮箱，明细是当时的品名与单价）、
--   用户个人分区里的订单副本，并清掉购物车里对应的行，同一个事务。不公开的商品与不存在的标识得到同一种拒绝。
-- - 校验要看到与日志顺序一致的商品：先写订单（拿到平台的日志锁），再在锁内复核公开投影；一次挂在提交之前的合并会先让下单等到它
--   提交，再按新的售价与可见范围裁决。不对公开投影的行加共享锁（合并持着日志锁去改同一行时两边会互相等待）。
-- - 取消 public.storefront_cancel_order(jsonb)：只能取消自己待处理的订单；与成员的处理改同一行，先提交的一方生效。
-- - 订单标识由用户端生成，重复提交只生成一张；取消带幂等键，重发返回原回执。按规则拒绝以 SQLSTATE ZA286 报出（DETAIL 是原因），
--   事务整体回滚。
-- - 订单副本 public.storefront_my_orders：用户个人分区里的只读副本，逐行等于下单人是本人的用户订单的对外字段（订单号、明细、合计、
--   状态、处理备注、下单时间）。开着行级安全且只有读策略；由下单、取消与成员的订单命令经 admin_private.order_changed() 在同一个
--   事务里维护；产品迁移每次执行都按工作台订单修复副本，本来一致时不写任何东西。
-- 可重复执行。
BEGIN;

CREATE TABLE IF NOT EXISTS public.storefront_my_orders (
  id uuid PRIMARY KEY,
  "userId" uuid NOT NULL,
  number varchar NOT NULL,
  amount numeric(12, 2) NOT NULL,
  status varchar NOT NULL,
  note text,
  items jsonb NOT NULL DEFAULT '[]',
  "placedAt" timestamptz(3) NOT NULL,
  "createdAt" timestamptz(3) NOT NULL DEFAULT now(),
  "updatedAt" timestamptz(3) NOT NULL DEFAULT now(),
  "createdBy" varchar,
  "updatedBy" varchar,
  rxdb_bucket text GENERATED ALWAYS AS ('user:' || "userId"::text) STORED
);
CREATE INDEX IF NOT EXISTS storefront_my_orders_bucket ON public.storefront_my_orders (rxdb_bucket);
ALTER TABLE public.storefront_my_orders ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public' AND tablename = 'storefront_my_orders' AND policyname = 'storefront_my_orders_read'
  ) THEN
    ALTER POLICY storefront_my_orders_read ON public.storefront_my_orders TO authenticated
      USING (rxdb_bucket = ANY ((SELECT public.rxdb_caller_scopes('read'))::text[]));
  ELSE
    CREATE POLICY storefront_my_orders_read ON public.storefront_my_orders FOR SELECT TO authenticated
      USING (rxdb_bucket = ANY ((SELECT public.rxdb_caller_scopes('read'))::text[]));
  END IF;
END $$;
REVOKE ALL ON public.storefront_my_orders FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.storefront_my_orders TO authenticated;
SELECT admin_private.ensure_sync_registration('storefront_my_orders', 'MyOrder');

-- 上限（夹具可以调低）与下单记录（最近 24 小时的下单次数按它数，删除了的订单也算）
CREATE TABLE IF NOT EXISTS admin_private.checkout_limits (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  max_pending integer NOT NULL DEFAULT 5 CHECK (max_pending > 0),
  max_daily integer NOT NULL DEFAULT 20 CHECK (max_daily > 0)
);
INSERT INTO admin_private.checkout_limits (singleton) VALUES (true) ON CONFLICT (singleton) DO NOTHING;
CREATE TABLE IF NOT EXISTS admin_private.checkout_placements (
  order_id uuid PRIMARY KEY,
  user_id uuid NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS checkout_placements_user ON admin_private.checkout_placements (user_id, at);
CREATE SEQUENCE IF NOT EXISTS admin_private.customer_order_number;
ALTER TABLE admin_private.checkout_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_private.checkout_placements ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON admin_private.checkout_limits, admin_private.checkout_placements FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE admin_private.customer_order_number FROM PUBLIC, anon, authenticated;

-- 脱敏邮箱，口径与审计相同（协作包 server/audit-details.ts 的 maskEmail）：本地部分留第一个字符加 ***，域名保留，一律小写
CREATE OR REPLACE FUNCTION admin_private.mask_email(p_email text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT pg_catalog.lower(pg_catalog.left(pg_catalog.split_part(p_email, '@', 1), 1)) || '***@'
    || pg_catalog.lower(pg_catalog.substr(p_email, pg_catalog.strpos(p_email, '@') + 1))
$$;
REVOKE ALL ON FUNCTION admin_private.mask_email(text) FROM PUBLIC, anon, authenticated;

-- 订单副本的期望内容（用户订单的对外字段）
CREATE OR REPLACE FUNCTION admin_private.my_order_items(p_order_id uuid)
RETURNS jsonb LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT COALESCE(pg_catalog.jsonb_agg(
    pg_catalog.jsonb_build_object('name', i.name, 'unitPrice', i."unitPrice", 'quantity', i.quantity)
    ORDER BY i.name COLLATE "C", i.id), '[]'::jsonb)
  FROM public.admin_order_items i WHERE i."orderId" = p_order_id
$$;
REVOKE ALL ON FUNCTION admin_private.my_order_items(uuid) FROM PUBLIC, anon, authenticated;

-- 订单变化之后维护副本（覆盖 202612130284 的空版本）：用户订单在就按它更新副本（字段没变不写），不在了或不是用户订单就删除副本
CREATE OR REPLACE FUNCTION admin_private.order_changed(p_order_id uuid)
RETURNS void LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  v_order public.admin_orders%ROWTYPE;
  v_items jsonb;
BEGIN
  SELECT * INTO v_order FROM public.admin_orders o WHERE o.id = p_order_id;
  IF NOT FOUND OR v_order.source <> 'customer' THEN
    DELETE FROM public.storefront_my_orders m WHERE m.id = p_order_id;
    RETURN;
  END IF;
  v_items := admin_private.my_order_items(v_order.id);
  -- 写入人记成下单的用户本人：副本只有对外字段，处理订单的成员是谁不进副本（安全评审）
  INSERT INTO public.storefront_my_orders AS m (id, "userId", number, amount, status, note, items, "placedAt", "createdBy", "updatedBy")
  VALUES (v_order.id, v_order."customerId", v_order.number, v_order.amount, v_order.status, v_order.note, v_items,
    v_order."placedAt", v_order."customerId"::text, v_order."customerId"::text)
  ON CONFLICT (id) DO UPDATE SET number = EXCLUDED.number, amount = EXCLUDED.amount, status = EXCLUDED.status,
    note = EXCLUDED.note, items = EXCLUDED.items, "placedAt" = EXCLUDED."placedAt", "updatedBy" = EXCLUDED."updatedBy"
  WHERE (m."userId", m.number, m.amount, m.status, m.note, m.items, m."placedAt")
    IS DISTINCT FROM (EXCLUDED."userId", EXCLUDED.number, EXCLUDED.amount, EXCLUDED.status, EXCLUDED.note, EXCLUDED.items, EXCLUDED."placedAt");
END
$$;
REVOKE ALL ON FUNCTION admin_private.order_changed(uuid) FROM PUBLIC, anon, authenticated;

-- 按规则拒绝：SQLSTATE ZA286，DETAIL 是原因（invalid、unavailable、price_changed、limit、state、not_found、exists），HINT 是给人看的说明
-- 早先的三参版本（上限值写进本函数之前）：留着会让三参调用有两个候选
DROP FUNCTION IF EXISTS admin_private.checkout_reject(text, text, text);
CREATE OR REPLACE FUNCTION admin_private.checkout_reject(
  p_reason text, p_message text, p_product text DEFAULT NULL, p_limit integer DEFAULT NULL
)
RETURNS void LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  -- 经 PostgREST 交回 message、details 与 hint：details 是原因，message 带上是哪一件商品（到上限时另带上限值
  -- `limit=<n>`），hint 是给人看的说明
  RAISE EXCEPTION '%', pg_catalog.format(
    'storefront operation rejected: %s product=%s%s', p_reason, COALESCE(p_product, ''),
    CASE WHEN p_limit IS NULL THEN '' ELSE ' limit=' || p_limit::text END
  ) USING ERRCODE = 'ZA286', DETAIL = p_reason, HINT = p_message;
END
$$;
REVOKE ALL ON FUNCTION admin_private.checkout_reject(text, text, text, integer) FROM PUBLIC, anon, authenticated;

-- 调用者：登录、邮箱已验证、是发起人
CREATE OR REPLACE FUNCTION admin_private.storefront_caller(p_initiator text)
RETURNS uuid LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM auth.users u WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'storefront operations need a signed-in, verified account' USING ERRCODE = '42501', DETAIL = 'unauthenticated';
  END IF;
  IF p_initiator IS DISTINCT FROM auth.uid()::text THEN
    RAISE EXCEPTION 'storefront operation initiator is not the caller' USING ERRCODE = '42501', DETAIL = 'initiator';
  END IF;
  RETURN auth.uid();
END
$$;
REVOKE ALL ON FUNCTION admin_private.storefront_caller(text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.storefront_place_order(p_order jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_user uuid := admin_private.storefront_caller(p_order ->> 'initiator');
  v_email text;
  v_id uuid;
  v_existing public.admin_orders%ROWTYPE;
  v_items jsonb := p_order -> 'items';
  v_item jsonb;
  v_index integer := 0;
  v_max_items integer;
  v_max_quantity integer;
  v_limits admin_private.checkout_limits%ROWTYPE;
  v_deployed record;
  v_number text;
  v_amount numeric := 0;
  v_product public.published_catalog_items%ROWTYPE;
  v_unit numeric;
BEGIN
  IF p_order ->> 'id' IS NULL OR p_order ->> 'id' !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    PERFORM admin_private.checkout_reject('invalid', '订单的标识不对');
  END IF;
  v_id := (p_order ->> 'id')::uuid;
  -- 同一张订单重复提交（响应丢了之后的重试）：只生成一张，返回原回执；别的账号用同一个标识被拒，读不到它
  SELECT * INTO v_existing FROM public.admin_orders o WHERE o.id = v_id;
  IF FOUND THEN
    IF v_existing.source = 'customer' AND v_existing."customerId" = v_user THEN
      RETURN pg_catalog.jsonb_build_object('status', 'applied', 'orderId', v_existing.id, 'number', v_existing.number,
        'amount', v_existing.amount);
    END IF;
    PERFORM admin_private.checkout_reject('invalid', '订单的标识不对');
  END IF;
  SELECT l.max_items, l.max_quantity INTO v_max_items, v_max_quantity FROM admin_private.order_limits l WHERE l.singleton;
  IF pg_catalog.jsonb_typeof(v_items) IS DISTINCT FROM 'array' OR pg_catalog.jsonb_array_length(v_items) = 0 THEN
    PERFORM admin_private.checkout_reject('invalid', '订单里没有商品');
  END IF;
  IF pg_catalog.jsonb_array_length(v_items) > v_max_items THEN
    PERFORM admin_private.checkout_reject('invalid', pg_catalog.format('一张订单至多 %s 件商品', v_max_items));
  END IF;
  FOR v_item IN SELECT value FROM pg_catalog.jsonb_array_elements(v_items) LOOP
    v_index := v_index + 1;
    IF v_item ->> 'productId' IS NULL OR v_item ->> 'productId' !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
      PERFORM admin_private.checkout_reject('unavailable', '商品已下架', v_item ->> 'productId');
    END IF;
    IF pg_catalog.jsonb_typeof(v_item -> 'quantity') IS DISTINCT FROM 'number'
      OR (v_item ->> 'quantity')::numeric <> pg_catalog.trunc((v_item ->> 'quantity')::numeric)
      OR (v_item ->> 'quantity')::numeric < 1 OR (v_item ->> 'quantity')::numeric > v_max_quantity THEN
      PERFORM admin_private.checkout_reject('invalid', pg_catalog.format('每件商品的数量要在 1～%s 之间', v_max_quantity), v_item ->> 'productId');
    END IF;
    IF pg_catalog.jsonb_typeof(v_item -> 'unitPrice') IS DISTINCT FROM 'number' OR (v_item ->> 'unitPrice')::numeric < 0 THEN
      PERFORM admin_private.checkout_reject('invalid', '单价不对', v_item ->> 'productId');
    END IF;
    -- 合计按提交的单价算：下面在锁内逐件核对单价等于当前的公开售价，不等就整体回滚
    v_amount := v_amount + (v_item ->> 'unitPrice')::numeric * (v_item ->> 'quantity')::integer;
  END LOOP;
  IF (SELECT pg_catalog.count(DISTINCT i ->> 'productId') FROM pg_catalog.jsonb_array_elements(v_items) AS i) <> v_index THEN
    PERFORM admin_private.checkout_reject('invalid', '同一件商品在订单里只能有一行');
  END IF;
  -- 同一个账号的结算排队：并发的两次结算不能一起越过上限（安全评审）
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('admin-checkout:' || v_user::text, 0));
  SELECT * INTO v_limits FROM admin_private.checkout_limits WHERE singleton;
  IF (SELECT pg_catalog.count(*) FROM public.admin_orders o
      WHERE o.source = 'customer' AND o."customerId" = v_user AND o.status = 'pending') >= v_limits.max_pending THEN
    PERFORM admin_private.checkout_reject(
      'limit-pending', pg_catalog.format('待处理的订单至多 %s 张，请等之前的订单处理之后再下单', v_limits.max_pending),
      NULL, v_limits.max_pending
    );
  END IF;
  IF (SELECT pg_catalog.count(*) FROM admin_private.checkout_placements p
      WHERE p.user_id = v_user AND p.at > pg_catalog.now() - interval '24 hours') >= v_limits.max_daily THEN
    PERFORM admin_private.checkout_reject(
      'limit-daily', pg_catalog.format('最近 24 小时至多下单 %s 次', v_limits.max_daily), NULL, v_limits.max_daily
    );
  END IF;
  SELECT * INTO v_deployed FROM admin_private.deployed_workspace();
  IF v_deployed.team_id IS NULL THEN
    PERFORM admin_private.checkout_reject('unavailable', '商品已下架');
  END IF;
  SELECT u.email INTO v_email FROM auth.users u WHERE u.id = v_user;
  v_number := 'S' || pg_catalog.to_char(pg_catalog.now(), 'YYYYMMDD') || '-'
    || pg_catalog.lpad(pg_catalog.nextval('admin_private.customer_order_number')::text, 6, '0');
  -- 先写订单：同步触发器写日志、拿到平台的日志锁；之后的校验在锁内看到与日志顺序一致的公开投影
  INSERT INTO public.admin_orders (id, "teamId", "appId", number, amount, source, "customerId", "customerEmail", "createdBy", "updatedBy")
  VALUES (v_id, v_deployed.team_id, v_deployed.app_id, v_number, v_amount, 'customer', v_user, admin_private.mask_email(v_email),
    v_user::text, v_user::text);
  FOR v_item IN SELECT value FROM pg_catalog.jsonb_array_elements(v_items) LOOP
    SELECT * INTO v_product FROM public.published_catalog_items p WHERE p.id = (v_item ->> 'productId')::uuid;
    IF NOT FOUND THEN
      -- 不公开的商品与不存在的标识同一种拒绝：下单函数不能成为探内部商品的口子
      PERFORM admin_private.checkout_reject('unavailable', '商品已下架', v_item ->> 'productId');
    END IF;
    v_unit := (v_item ->> 'unitPrice')::numeric;
    IF v_product.price <> v_unit THEN
      PERFORM admin_private.checkout_reject('price_changed', pg_catalog.format('%s 的价格已变', v_product.name), v_item ->> 'productId');
    END IF;
    INSERT INTO public.admin_order_items (id, "teamId", "appId", "orderId", name, "unitPrice", quantity, "createdBy", "updatedBy")
    VALUES (gen_random_uuid(), v_deployed.team_id, v_deployed.app_id, v_id, v_product.name, v_product.price,
      (v_item ->> 'quantity')::integer, v_user::text, v_user::text);
  END LOOP;
  PERFORM admin_private.order_changed(v_id);
  DELETE FROM public.storefront_cart_items c
  WHERE c."userId" = v_user AND c."productId" IN (
    SELECT (i ->> 'productId')::uuid FROM pg_catalog.jsonb_array_elements(v_items) AS i
  );
  INSERT INTO admin_private.checkout_placements (order_id, user_id) VALUES (v_id, v_user);
  RETURN pg_catalog.jsonb_build_object('status', 'applied', 'orderId', v_id, 'number', v_number, 'amount', v_amount);
END
$$;
REVOKE ALL ON FUNCTION public.storefront_place_order(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.storefront_place_order(jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.storefront_cancel_order(p_command jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_user uuid := admin_private.storefront_caller(p_command ->> 'initiator');
  v_key uuid;
  v_prior admin_private.order_receipts%ROWTYPE;
  v_order public.admin_orders%ROWTYPE;
  v_receipt jsonb;
BEGIN
  IF p_command ->> 'key' IS NULL OR p_command ->> 'key' !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    OR p_command ->> 'orderId' IS NULL OR p_command ->> 'orderId' !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
    PERFORM admin_private.checkout_reject('invalid', '取消的请求不对');
  END IF;
  v_key := (p_command ->> 'key')::uuid;
  SELECT * INTO v_prior FROM admin_private.order_receipts r WHERE r.key = v_key;
  IF FOUND THEN
    IF v_prior.user_id <> v_user::text THEN
      RAISE EXCEPTION 'storefront operation initiator is not the caller' USING ERRCODE = '42501', DETAIL = 'initiator';
    END IF;
    RETURN v_prior.receipt;
  END IF;
  SELECT * INTO v_order FROM public.admin_orders o
  WHERE o.id = (p_command ->> 'orderId')::uuid AND o.source = 'customer' AND o."customerId" = v_user
  FOR UPDATE;
  IF NOT FOUND THEN
    PERFORM admin_private.checkout_reject('not_found', '没有这张订单');
  END IF;
  IF v_order.status <> 'pending' THEN
    PERFORM admin_private.checkout_reject('state', '订单已在处理，不能取消');
  END IF;
  UPDATE public.admin_orders o SET status = 'cancelled', revision = o.revision + 1, "updatedBy" = v_user::text
  WHERE o.id = v_order.id;
  PERFORM admin_private.order_changed(v_order.id);
  v_receipt := pg_catalog.jsonb_build_object('status', 'applied', 'orderId', v_order.id, 'key', v_key);
  INSERT INTO admin_private.order_receipts (key, team_id, app_id, user_id, receipt)
  VALUES (v_key, v_order."teamId", v_order."appId", v_user::text, v_receipt);
  RETURN v_receipt;
END
$$;
REVOKE ALL ON FUNCTION public.storefront_cancel_order(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.storefront_cancel_order(jsonb) TO authenticated;

-- 变更历史按「调用者能否编辑这一行」开放（平台 rxdb_caller_can_edit，部署方覆盖）：订单副本是只读的，平台默认却认为本人分区的行
-- 本人都能编辑，历史里的操作者（处理订单的成员）就会交给下单的用户。覆盖成对订单副本一律不能编辑，其余交回平台默认（安全评审）。
-- 平台 SQL 重跑会换回平台默认，安装步骤在其后全量重跑产品迁移恢复它。
CREATE OR REPLACE FUNCTION public.rxdb_caller_can_edit(p_namespace text, p_entity text, p_row jsonb)
RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = pg_catalog, pg_temp AS $$
  SELECT CASE
    WHEN p_namespace = 'public' AND p_entity = 'MyOrder' THEN false
    ELSE public.rxdb_caller_can_edit_default(p_namespace, p_entity, p_row)
  END
$$;
REVOKE ALL ON FUNCTION public.rxdb_caller_can_edit(text, text, jsonb) FROM PUBLIC, anon, authenticated;

-- 安装即修复：副本按工作台的用户订单增删改，本来一致时不写任何东西
DELETE FROM public.storefront_my_orders m
WHERE NOT EXISTS (SELECT 1 FROM public.admin_orders o WHERE o.id = m.id AND o.source = 'customer');
DO $$
DECLARE
  v_id uuid;
BEGIN
  FOR v_id IN SELECT o.id FROM public.admin_orders o WHERE o.source = 'customer' ORDER BY o.id LOOP
    PERFORM admin_private.order_changed(v_id);
  END LOOP;
END $$;

NOTIFY pgrst, 'reload schema';
COMMIT;
