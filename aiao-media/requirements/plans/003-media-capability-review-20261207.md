# 003 媒体能力分支评审与修复记录

日期：2026-12-07。性质：对 `peng/003-media-capability-editor` 最近两次提交 `792442132^..dc18a260c`（共 43 个文件，+1751/-220）的一次性整分支评审，不占用 RV 编号。评审时状态为 `792442132^` 之后的 `dc18a260c`；修复提交 `e984a7e68` 已落在本地分支，未推送。

## 判断

✅ 值得合入。两次提交覆盖 306/303 同步隔离、110 PGMQ PoC、005 桌面安装与 111 多模态验收，隔离证据完整，故事状态与实际代码一致。评审发现 1 个可复现缺陷（后台同步部分失败时不暂停），已补失败测试并最小修复。保留项均为外部环境与正式验收缺口，不影响本地合入评审。

## 评审范围与方法

- 逐条核对 `MEDIA-US-306`、`MEDIA-US-303`、`MEDIA-US-110`、`MEDIA-US-005`、`MEDIA-US-111` 的验收标准、故事结论与实现代码。
- 沿 Web、后台 Node、AiaoRX 插件与 Supabase 的实际调用链检查：写入中断与回执丢失、重复投递、租约争用、重复确认、结果过期、停止同步/退出/切账号/切工作区后的迟到响应。
- 复验入口：`pnpm nx run aiao-media-e2e:backend-rxdb-supabase-e2e`、`sync-management-supabase-e2e`、`multimodal-e2e`、`pnpm nx run aiao-media-api:pgmq-local-test`、`pnpm nx run aiao-media-desktop:desktop-local-install-test`、`pnpm test-all`。

## 已修复问题

### 后台同步部分失败时权限/身份错误不暂停

- 位置：`aiao-media/apps/api/src/backend-rxdb/backend-rxdb-lifecycle.ts` `needsIntervention`。
- 触发步骤：后台同步部分成功后因 RLS 或远端身份错误中断，`syncManager.sync()` 抛 `AiaoRxPartialSyncError`（根因在 `error.cause`，如 `SupabaseDataError` 42501、`RemoteBackendMismatchError`）。
- 预期结果：按 MEDIA-US-306 AC6/AC8 进入 `paused`，保留本地待推数据并停止危险同步。
- 实际结果：包装类型不被识别，误判为瞬时故障，永久 `retrying`（退避至每 60 秒重试）。
- 影响：权限撤销/身份更换场景不暂停，操作者收不到可恢复信号；本地数据不丢但同步语义失效。
- 修复：`needsIntervention` 解包 `AiaoRxPartialSyncError.cause`；先补失败测试确认红（`backend-rxdb.test.ts`「部分同步包装的权限或远端身份错误按需要人工干预暂停」），再做最小修复转绿。提交 `e984a7e68`。

## 分故事结论

| 故事         | 结论                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MEDIA-US-306 | 8 条功能 AC 已在隔离环境通过。写入前断进程与提交后丢回执两种中断均只产生一条远端变更日志、修订号 +1；Realtime 断线补拉、修订冲突、权限暂停恢复、远端身份更换均复验通过。上述缺陷已修复。双区域正式部署验证仍待外部环境。                                                                                                                                                                           |
| MEDIA-US-303 | AC3/AC4 已通过。停止同步、退出、切账号/工作区后旧请求的迟到响应不进入新空间（配额、导出、删除、启用同步均挂 `metadataScope` abort 守卫）；两个独立浏览器资料草稿往返、断网重开、冲突保留双方版本通过隔离浏览器验收。独立物理设备与正式 Web/Tauri 跨设备待验。                                                                                                                                      |
| MEDIA-US-110 | 7/10 条 AC 通过，结论保留 Durable Object。重复投递、租约争用、provider 成功后崩溃重放、重复确认单次结算、结果过期回收均成立；任务状态、私有对象与积分流水一致。消费者自身保证与受控供应商幂等承诺的边界已区分，真实供应商幂等与双区域演练仍待验。                                                                                                                                                  |
| MEDIA-US-005 | 自动化脚本覆盖新资料启动、移除安装副本后重装且工作区指针与两个 SQLite 文件名一致；2026-12-07 沙箱外复跑通过（`freshProfile=true, databases=2, signedBundle=ad-hoc, reinstall=true`，2 分 15 秒）。0.1.0→0.1.1 升级与损坏包回退为手工 QA 证据（PNG 7,081,647 字节、SHA-256 `ae86c109a81bde3fa6881851f5bf6fee63da4aa46987e801b7a70b37911acf40`）。AC1 干净 macOS 与 AC5 Developer ID 签名/公证仍缺。 |
| MEDIA-US-111 | 12 条 AC 中 8 条通过，4 条保留正式 provider 验收。验收脚本逐项验证四类媒体生成请求数=1、单笔扣费（2/1/4/8，`request_id` 匹配）、下载字节/摘要与作品库回读播放。fixture 的 release UUID `92883918-76ac-47de-a424-4bc5af23bee9` 是本地夹具，不是正式版本。                                                                                                                                           |

## 观察项（不修）

- PGMQ PoC：revision CAS 失败后旧结果对象没有独立 TTL，只有任务 `expires_at` 覆盖 `received/charged/failed`；当前 PoC 无修订入口，属理论泄漏，切换生产前需补结果对象回收。
- 后台生命周期：推送修订冲突按 `failed` 计数进入重试循环，依赖后续 pull 收敛，生命周期层没有冲突提示出口；AC5 的可观察冲突目前由 `onError` 与远端日志承担。

## 验证依据

- `aiao-media-api` Node 单测 36 通过/1 跳过，vitest 17 通过/3 跳过；新增生命周期回归 10/10 通过。
- `aiao-media` Web 单测 58 文件 997 通过。
- 一次性隔离 Supabase 后台集成 3/3 通过（workspace pull/push 与身份轮换暂停恢复、Realtime 断线恢复/冲突/tombstone、配置双向同步）。
- `pgmq-local-test`：事务回滚、三个硬退出位置、单次确认结算与删除、错误归档、过期回收、并发消费全 PASS；实测 180 秒任务续租 112 次、积压 0、死信 3。
- `backend-rxdb-supabase-e2e`、`sync-management-supabase-e2e`、`multimodal-e2e`（7/7）沙箱外通过。
- `desktop-local-install-test` 沙箱外通过：新资料启动、移除后重装，原生进程打开同一工作区与两份 SQLite，ad-hoc 严格签名校验。
- `pnpm test-all`：`lint, typecheck, test, test-memory, test-browser, build, audit-lazy-backend, e2e` 122 个项目全绿，耗时 7 分 5 秒。
- 执行环境注意：`aiao-media:build:production` 与 Playwright Chrome fixture 在本机沙箱内会静默退出（Angular 构建原生插件与 Chrome 启动被沙箱中止），沙箱外复跑即通过；这不是仓库代码问题。

## 仍待外部环境

- 111 T065：评审账号（`AIAO_MEDIA_ACCEPTANCE_EMAIL`/`AIAO_MEDIA_ACCEPTANCE_PASSWORD`）、可用积分（四类共 ≥15）、正式 release UUID（`AIAO_MEDIA_ACCEPTANCE_RELEASE`）、审核过的离线资源摘要（`AIAO_MEDIA_ACCEPTANCE_MANIFEST_SHA256`）、可选 ASR 输入（`AIAO_MEDIA_ACCEPTANCE_ASR_FILE`）。
- 306 双区域正式部署验证；110 国内自建与海外托管演练、真实供应商幂等承诺与成本评审；303 独立物理设备与正式 Web/Tauri 跨设备；005 干净 macOS 与正式签名公证。
- 305 保持 Blocked，本轮未执行正式库 SQL、未部署、未推送、未合并。

## T065 输入清单（可直接转发的说明）

> 请提供 MEDIA-US-111 正式 provider 验收（T065）所需的以下输入，全部齐备后我们会在正式站发起四类媒体各一次的验收，共扣 15 积分：
>
> 1. 评审账号：正式站 `https://media.aiao.io` 可登录的邮箱和密码，账号可用积分不少于 15（TTS 2 + ASR 1 + 音乐 4 + 视频 8）。
> 2. 正式 release UUID：正式站当前部署版本对应的 `AIAO_MEDIA_ACCEPTANCE_RELEASE`。
> 3. 离线资源摘要：正式站 `https://media.aiao.io/offline-manifest.json` 经审核确认后的 SHA-256（`AIAO_MEDIA_ACCEPTANCE_MANIFEST_SHA256`）。
> 4. 可选：ASR 输入音频文件路径（`AIAO_MEDIA_ACCEPTANCE_ASR_FILE`），缺省用内置 WAV fixture。
>
> 验收脚本要求：`AIAO_MEDIA_ACCEPTANCE_GENERATE=1`、`AIAO_MEDIA_ACCEPTANCE_ORIGIN=https://media.aiao.io`，运行环境不得开启 `DEBUG`/`PWDEBUG`。脚本会自动校验四类媒体的单笔积分流水、下载字节/摘要与作品库回读，结果写入人工核查记录目录，不会自动重发。
