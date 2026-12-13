-- ============================================
-- 用户端的购物车（ADMIN-US-285）：直写在登录用户自己的个人分区，跨设备经平台的日志自动同步
-- ============================================
-- - public.storefront_cart_items：一行是「一个用户的一件商品」，分区列取 user:<所属用户>，登记日志（ADMIN-US-281 的辅助步骤）。
-- - 行级安全只放行本人：读与写都按 rxdb_caller_scopes()，授权函数只对邮箱已验证的账号交出它自己的个人分区（202611290001）；
--   增与改另要求写后的行记在本人名下（所属用户与写入人都是调用者），换号之后旧账号排队的写入不会以新账号落库。访客没有任何权限。
-- - 行标识由账号自己的购物车密钥与商品派生（客户端计算），两台设备各自加入同一件商品时落到同一行；密钥是服务端为每个账号生成的
--   随机值，只经 public.storefront_cart_key() 交给本人。平台的存在性探针以定义者权限回答任何同步表里某个标识在不在：行标识若照
--   平台关联行的公开公式由用户与商品派生，任何登录账号都能探出别人的购物车里有什么。
-- - 不对公开投影建外键：撤下商品不去动别人的购物车，能不能买在结算时由服务端判定。
-- - 上限（admin_private.cart_limits，夹具可以调低）：每个账号的行数、单行数量与每分钟的写入次数。任何邮箱都能注册、每次写入都要拿
--   平台的全库日志锁，所以上限放在表上、以权限错误（42501）按记录拒绝，不依赖网关的限流。
-- 可重复执行。
BEGIN;

CREATE TABLE IF NOT EXISTS public.storefront_cart_items (
  id uuid PRIMARY KEY,
  "userId" uuid NOT NULL,
  "productId" uuid NOT NULL,
  quantity integer NOT NULL,
  "createdAt" timestamptz(3) NOT NULL DEFAULT now(),
  "updatedAt" timestamptz(3) NOT NULL DEFAULT now(),
  "createdBy" varchar,
  "updatedBy" varchar,
  rxdb_bucket text GENERATED ALWAYS AS ('user:' || "userId"::text) STORED,
  CONSTRAINT storefront_cart_items_one_row UNIQUE ("userId", "productId")
);
CREATE INDEX IF NOT EXISTS storefront_cart_items_bucket ON public.storefront_cart_items (rxdb_bucket);

-- 每个账号的购物车密钥
CREATE TABLE IF NOT EXISTS admin_private.cart_keys (
  user_id uuid PRIMARY KEY,
  key uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE admin_private.cart_keys ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON admin_private.cart_keys FROM PUBLIC, anon, authenticated;

-- 上限与写入频率的计数（按账号、按分钟）
CREATE TABLE IF NOT EXISTS admin_private.cart_limits (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  max_rows integer NOT NULL DEFAULT 50 CHECK (max_rows > 0),
  max_quantity integer NOT NULL DEFAULT 999 CHECK (max_quantity > 0),
  max_writes_per_minute integer NOT NULL DEFAULT 60 CHECK (max_writes_per_minute > 0)
);
INSERT INTO admin_private.cart_limits (singleton) VALUES (true) ON CONFLICT (singleton) DO NOTHING;
CREATE TABLE IF NOT EXISTS admin_private.cart_writes (
  user_id uuid PRIMARY KEY,
  window_start timestamptz NOT NULL,
  writes integer NOT NULL
);
ALTER TABLE admin_private.cart_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_private.cart_writes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON admin_private.cart_limits, admin_private.cart_writes FROM PUBLIC, anon, authenticated;

-- 本人取自己的购物车密钥（没有就生成一把）：只返回调用者自己的，邮箱未验证的账号拿不到
CREATE OR REPLACE FUNCTION public.storefront_cart_key()
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_key uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM auth.users u WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'cart key needs a signed-in, verified account' USING ERRCODE = '42501';
  END IF;
  INSERT INTO admin_private.cart_keys (user_id) VALUES (auth.uid()) ON CONFLICT (user_id) DO NOTHING;
  SELECT k.key INTO v_key FROM admin_private.cart_keys k WHERE k.user_id = auth.uid();
  RETURN v_key;
END
$$;
REVOKE ALL ON FUNCTION public.storefront_cart_key() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.storefront_cart_key() TO authenticated;

-- 上限：以权限错误按记录拒绝。删除（含结算清掉购物车）不计入写入频率，也不受行数约束
CREATE OR REPLACE FUNCTION admin_private.check_cart_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_limits admin_private.cart_limits%ROWTYPE;
  v_writes integer;
BEGIN
  -- INSERT … ON CONFLICT DO UPDATE 先触发插入一侧：行已经在了就交给随后的更新一侧，不在这里计数，也不算新行
  IF TG_OP = 'INSERT' AND EXISTS (SELECT 1 FROM public.storefront_cart_items c WHERE c.id = NEW.id) THEN
    RETURN NEW;
  END IF;
  SELECT * INTO v_limits FROM admin_private.cart_limits WHERE singleton;
  IF NEW.quantity < 1 OR NEW.quantity > v_limits.max_quantity THEN
    RAISE EXCEPTION 'cart quantity must be between 1 and %', v_limits.max_quantity
      USING ERRCODE = '42501', DETAIL = 'cart-quantity';
  END IF;
  IF TG_OP = 'INSERT' AND (
    SELECT pg_catalog.count(*) FROM public.storefront_cart_items c WHERE c."userId" = NEW."userId"
  ) >= v_limits.max_rows THEN
    RAISE EXCEPTION 'cart can hold at most % items', v_limits.max_rows USING ERRCODE = '42501', DETAIL = 'cart-rows';
  END IF;
  INSERT INTO admin_private.cart_writes AS w (user_id, window_start, writes)
  VALUES (NEW."userId", pg_catalog.date_trunc('minute', pg_catalog.now()), 1)
  ON CONFLICT (user_id) DO UPDATE SET
    writes = CASE WHEN w.window_start = EXCLUDED.window_start THEN w.writes + 1 ELSE 1 END,
    window_start = EXCLUDED.window_start
  RETURNING w.writes INTO v_writes;
  IF v_writes > v_limits.max_writes_per_minute THEN
    RAISE EXCEPTION 'cart writes are limited to % per minute', v_limits.max_writes_per_minute
      USING ERRCODE = '42501', DETAIL = 'cart-rate';
  END IF;
  RETURN NEW;
END
$$;
REVOKE ALL ON FUNCTION admin_private.check_cart_write() FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE TRIGGER check_cart_write BEFORE INSERT OR UPDATE ON public.storefront_cart_items
  FOR EACH ROW EXECUTE FUNCTION admin_private.check_cart_write();

-- 行级安全：只有本人读写，写后的行记在本人名下
ALTER TABLE public.storefront_cart_items ENABLE ROW LEVEL SECURITY;
DO $$
DECLARE
  v_policy record;
BEGIN
  FOR v_policy IN
    SELECT * FROM (VALUES
      ('storefront_cart_items_read', 'SELECT',
        'rxdb_bucket = ANY ((SELECT public.rxdb_caller_scopes(''read''))::text[])', NULL),
      ('storefront_cart_items_insert', 'INSERT', NULL,
        'rxdb_bucket = ANY ((SELECT public.rxdb_caller_scopes(''edit''))::text[]) AND "userId" = (SELECT auth.uid()) AND "updatedBy" = (SELECT auth.uid())::text'),
      ('storefront_cart_items_update', 'UPDATE',
        'rxdb_bucket = ANY ((SELECT public.rxdb_caller_scopes(''edit''))::text[])',
        'rxdb_bucket = ANY ((SELECT public.rxdb_caller_scopes(''edit''))::text[]) AND "userId" = (SELECT auth.uid()) AND "updatedBy" = (SELECT auth.uid())::text'),
      ('storefront_cart_items_delete', 'DELETE',
        'rxdb_bucket = ANY ((SELECT public.rxdb_caller_scopes(''edit''))::text[])', NULL)
    ) AS p(name, command, using_expr, check_expr)
  LOOP
    EXECUTE pg_catalog.format(
      CASE WHEN EXISTS (
        SELECT 1 FROM pg_catalog.pg_policies
        WHERE schemaname = 'public' AND tablename = 'storefront_cart_items' AND policyname = v_policy.name
      ) THEN 'ALTER POLICY %1$I ON public.storefront_cart_items TO authenticated%3$s%4$s'
      ELSE 'CREATE POLICY %1$I ON public.storefront_cart_items FOR %2$s TO authenticated%3$s%4$s' END,
      v_policy.name, v_policy.command,
      CASE WHEN v_policy.using_expr IS NULL THEN '' ELSE ' USING (' || v_policy.using_expr || ')' END,
      CASE WHEN v_policy.check_expr IS NULL THEN '' ELSE ' WITH CHECK (' || v_policy.check_expr || ')' END
    );
  END LOOP;
END $$;
REVOKE ALL ON public.storefront_cart_items FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.storefront_cart_items TO authenticated;
SELECT admin_private.ensure_sync_registration('storefront_cart_items', 'CartItem');

NOTIFY pgrst, 'reload schema';
COMMIT;
