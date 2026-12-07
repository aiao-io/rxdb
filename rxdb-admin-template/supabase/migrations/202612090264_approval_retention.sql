BEGIN;

-- 策略修订保存开关。旧策略读取默认关闭。
ALTER TABLE admin_private.policies
  ADD COLUMN IF NOT EXISTS keep_approvals boolean NOT NULL DEFAULT false;

-- 新候选保存服务端选出的批准基准。空值表示该候选自身。
ALTER TABLE admin_private.candidates
  ADD COLUMN IF NOT EXISTS approval_base_id text;

COMMIT;
