BEGIN;
-- 变更请求分页（ADMIN-US-265 技术笔记「待我审核：一个读取函数」末条）：变更请求页的「我发起的」「全部」两组不再在团队页窗口（最近 50 条）里
-- 筛选，改为经这个读取函数按作者、按写入顺序分页读取，窗口之外的照常列出、翻页不漏不重。
--   1. 只读读取函数 public.admin_pr_page(p_team_id, p_app_id, p_before, p_limit, p_author_id)：返回工作区里变更请求的一页，按写入顺序倒序，
--      每行的列与只读投影 public.admin_prs 相同（含 seq）。p_before 是游标（上一页最旧一条的 seq，不含；为空时从最新的读起），p_limit 是
--      1～101（读取层每页 1～100 条、多取一条判断还有没有更早的），p_author_id 为空时不按作者筛选。写法同 admin_audit_page()：STABLE、
--      SECURITY DEFINER、search_path 为空；先判定成员资格，不可读（非成员、被撤权）返回 NULL，入参不合法时报 22023；只授权给 authenticated。
--      两个分支各走自己的索引逆序扫描，读的行数只与页大小有关，与工作台里变更请求的总数无关。
--   2. 变更请求表加「工作区 + 作者 + 写入顺序」的索引：「我发起的」按它逆序取一页；「全部」沿用 202611170004 的 prs_order。
-- 只追加，不改团队页、只读投影 public.admin_prs 与其余读取函数。全部语句幂等（CREATE OR REPLACE、IF NOT EXISTS），可整套重跑。

CREATE INDEX IF NOT EXISTS prs_author ON admin_private.prs (team_id, app_id, author_id, seq);

CREATE OR REPLACE FUNCTION public.admin_pr_page(
  p_team_id text, p_app_id text, p_before bigint, p_limit integer, p_author_id text DEFAULT NULL
) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_before bigint := coalesce(p_before, 9223372036854775807);
  v_page jsonb;
BEGIN
  IF NOT admin_private.can_read(p_team_id, p_app_id) THEN
    RETURN NULL;
  END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 101 THEN
    RAISE EXCEPTION 'admin_pr_page reads 1 to 101 change requests per page' USING ERRCODE = '22023';
  END IF;
  IF p_author_id IS NULL THEN
    SELECT coalesce(jsonb_agg(to_jsonb(e) ORDER BY e.seq DESC), '[]'::jsonb) INTO v_page
    FROM (
      SELECT p.id, p.task_id, p.author_id, p.title, p.description, p.target, p.status, p.revision, p.candidate_id,
        p.subscribers, p.auto_merge_by, p.auto_merge_generation, p.auto_merge_source, p.seq
      FROM admin_private.prs p
      WHERE p.team_id = p_team_id AND p.app_id = p_app_id AND p.seq < v_before
      ORDER BY p.seq DESC LIMIT p_limit
    ) e;
  ELSE
    SELECT coalesce(jsonb_agg(to_jsonb(e) ORDER BY e.seq DESC), '[]'::jsonb) INTO v_page
    FROM (
      SELECT p.id, p.task_id, p.author_id, p.title, p.description, p.target, p.status, p.revision, p.candidate_id,
        p.subscribers, p.auto_merge_by, p.auto_merge_generation, p.auto_merge_source, p.seq
      FROM admin_private.prs p
      WHERE p.team_id = p_team_id AND p.app_id = p_app_id AND p.author_id = p_author_id AND p.seq < v_before
      ORDER BY p.seq DESC LIMIT p_limit
    ) e;
  END IF;
  RETURN v_page;
END
$$;

REVOKE ALL ON FUNCTION public.admin_pr_page(text, text, bigint, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_pr_page(text, text, bigint, integer, text) TO authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
