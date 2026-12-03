/**
 * 协作界面的英文词条表：键是源码里的中文原文（也是中文界面的显示文本），值是英文译文。
 * `{v0}`、`{v1}` 等占位符在键与译文里必须一一对应。
 * 凡是会显示给用户的中文字面量（含服务端经 HTTP 返回的消息）都必须在此登记，`messages.spec.ts` 会扫描源码强制检查。
 */
export const collaborationEnglish: Record<string, string> = {
  '实时连接暂不可用，可点「拉取」查看最新状态': 'The live connection is unavailable. Pull to see the latest status',
  'JSON 格式错误': 'Invalid JSON',
  变更请求不在可合并状态: 'This change request is not ready to merge',
  变更请求不存在: 'Change request not found',
  变更请求已关闭或合并: 'This change request is closed or merged',
  变更请求标识已存在: 'Change request ID already exists',
  变更请求的目标必须是主干: 'The change request must target main',
  'SUPABASE_ANON_KEY 必须是公开 anon 或 publishable key': 'SUPABASE_ANON_KEY must be a public anon or publishable key',
  命令入口的数据库连接必须使用协作专用数据库角色:
    'The command entry must connect with the dedicated collaboration database role',
  '一次推送需要 1～100 个版本': 'Each push must contain 1–100 versions',
  上下文已切换: 'The context has changed',
  不支持的操作: 'Unsupported operation',
  不能审核自己的变更请求: 'You cannot review your own change request',
  不能授予自己没有的权限: 'You cannot grant permissions you do not have',
  不能接管其他分支的版本: 'You cannot adopt versions from another branch',
  '工作台里至少要保留一名管理员（六项权限俱全）':
    'The workbench must keep at least one administrator who holds all six permissions',
  不能调整权限比自己多的成员: 'You cannot change a member who has more permissions than you',
  分支不存在: 'Branch not found',
  版本不存在: 'Version not found',
  合并预览不存在: 'Merge preview not found',
  审计事件不存在: 'Audit event not found',
  '此分支已分叉，请另存为新分支': 'This branch has diverged. Save your work as a new branch',
  分支已有打开的变更请求: 'This branch already has an open change request',
  分支标识已存在: 'Branch ID already exists',
  分支没有已推送的版本: 'This branch has no pushed versions',
  分支编辑权限已撤销: 'Branch editing permission has been revoked',
  '会话已失效，请重新登录': 'Your session is invalid. Sign in again',
  合并预览不属于此变更请求: 'The merge preview does not belong to this change request',
  合并预览与重新检查的结果不一致: 'The merge preview differs from the verified result',
  // 压缩合并（ADMIN-US-275）：合并预览没有改动时没有可写进主干的版本
  '拉取长时间没有进展，已停止；修改都在，可以再拉取一次':
    'The pull made no progress for too long and was stopped. Your changes are safe; you can pull again',
  '合并预览没有改动：分支上的修改已全部在主干上，可以关闭这条变更请求':
    'The merge preview has no changes: everything on this branch is already on main. You can close this change request',
  '合并预览已过期，请重新预览、检查和审核': 'This merge preview is stale. Preview, check and review it again',
  // 一步送审（ADMIN-US-262）：只持有审核权的成员只能刷新已不是当前的合并预览
  '合并预览仍是当前的，不需要刷新': 'The merge preview is still current; no refresh is needed',
  先推送分支的修改再创建变更请求: 'Push the branch changes before creating a change request',
  先打开分支: 'Open a branch first',
  先登录并进入工作台: 'Sign in and open the workbench first',
  先送审: 'Submit for review first',
  先进入工作台: 'Open the workbench first',
  '其他页面已改动这条分支，请保留输入后重新打开': 'Another page changed this branch. Preserve your input and reopen it',
  分叉回执缺少版本: 'The fork receipt is missing its version',
  初始化参数与已有工作台归属不一致: 'Bootstrap settings do not match the existing workbench',
  初始管理员必须是认证提供方确认的已验证用户:
    'The initial administrator must be verified by the authentication provider',
  初始管理员必须有已验证邮箱: 'The initial administrator must have a verified email',
  前置审批阶段尚未完成: 'Prerequisite approval stages are incomplete',
  '匿名记录 ID 跨实体重复，无法安全导入':
    'Anonymous records have duplicate IDs across entities and cannot be safely imported',
  只有分支所有者可以编辑这条分支: 'Only the branch owner can edit this branch',
  '只有线程发起者、审核者或合并者能处理线程': 'Only the thread author, a reviewer or a merger can resolve this thread',
  只能修改自己的评论: 'You can only edit your own comments',
  已合并的变更请求不能重开: 'A merged change request cannot be reopened',
  变更请求已在审核中: 'This change request is already in review',
  推送回执缺少版本: 'The push receipt is missing its version',
  推送队列已变化: 'The push queue has changed',
  字段不属于所选版本: 'This field is not in the selected version',
  字段讨论必须绑定记录: 'A field discussion must reference a record',
  存在未解除的退回修改: 'An unresolved send-back blocks merging',
  审批前置阶段必须位于当前阶段之前: 'Approval prerequisites must precede this stage',
  审批阶段或人数无效: 'Invalid approval stage or required count',
  '此分支已合并，请新建分支': 'This branch is merged. Create a new branch',
  '已接受的邀请不能撤回成员关系，请使用移除成员':
    'An accepted invitation cannot revoke membership. Remove the member explicitly',
  已接受的邀请不能重发: 'An accepted invitation cannot be resent',
  幂等键已绑定其他请求或参数: 'This operation ID is bound to another request or parameters',
  当前用户没有操作权限: 'You do not have permission for this operation',
  必须处理的讨论尚未解决: 'Required discussions are unresolved',
  成员不存在: 'Member not found',
  找不到可信共同起点: 'A trusted common ancestor could not be found',
  接口不存在: 'Endpoint not found',
  版本图不能包含环: 'The version graph cannot contain cycles',
  版本的父链不连续: 'The version parent chain is not continuous',
  撤销阻塞意见必须填写理由: 'Provide a reason to dismiss a blocking review',
  操作不受支持: 'Unsupported operation',
  操作失败: 'Operation failed',
  新版本的作者必须是当前用户: 'The current user must be the author of new versions',
  无权读取此回执: 'You do not have permission to read this receipt',
  无法确认分叉起点: 'The fork ancestor could not be verified',
  最终结果检查未通过: 'The final result did not pass checks',
  有效成员必须有查看权限: 'Active members must have read permission',
  '服务暂时不可用，请稍后按原请求重试': 'The service is unavailable. Retry the original request later',
  服务端回执与版本不一致: 'The server receipt does not match the version',
  本地上下文不匹配: 'The local context does not match',
  '本机有修改，请先保留或另存为新分支': 'Local changes exist. Preserve them or save as a new branch first',
  来源未获授权: 'This origin is not allowed',
  标记必须处理需要审核或合并权限: 'Marking a thread as required needs review or merge permission',
  没有可撤销的阻塞意见: 'No blocking review to dismiss',
  没有结果不确定的请求: 'No request is awaiting its result',
  没有本机分叉的版本: 'No local forked versions exist',
  没有此分支的编辑权限: 'You cannot edit this branch',
  没有此审批阶段的权限: 'You cannot approve this stage',
  没有管理此变更请求的权限: 'You cannot manage this change request',
  '版本已变化，请刷新后重试': 'The version has changed. Refresh and retry',
  '相同版本 ID 不能修改内容或作者': 'A version ID cannot be reused with different content or authorship',
  离线页面缓存失败: 'The offline page cache failed',
  离线页面缓存尚未激活: 'The offline page cache is not active yet',
  离线页面缓存超时: 'The offline page cache timed out',
  缺少当前合并预览的有效批准: 'Valid approvals for the current merge preview are missing',
  退回修改必须填写原因: 'Provide a reason when sending back',
  认证未配置: 'Authentication is not configured',
  讨论不存在: 'Discussion not found',
  讨论已存在或内容为空: 'The discussion already exists or its content is empty',
  记录不存在: 'Record not found',
  记录不属于所选版本: 'The record is not in the selected version',
  记录讨论必须绑定合并预览: 'A record discussion must reference a merge preview',
  评论不能为空: 'A comment cannot be empty',
  评论已删除或内容为空: 'The comment was deleted or its content is empty',
  '请求不能超过 4 MiB': 'The request cannot exceed 4 MiB',
  请求失败: 'Request failed',
  '请求结果不确定，请确认或重试原请求': 'The request result is uncertain. Confirm or retry the original request.',
  请求字段不合法: 'Invalid request fields',
  请求格式错误: 'Invalid request format',
  请登录: 'Sign in first',
  请联网验证身份后再打开工作台里的修改: 'Connect and verify your identity before opening changes in the workbench',
  请重新登录: 'Sign in again',
  请重新验证邮箱: 'Verify your email again',
  账号不匹配: 'The account does not match',
  还有未解决的冲突: 'Unresolved conflicts remain',
  通知不存在: 'Notification not found',
  邀请不存在: 'Invitation not found',
  邀请有效期必须在七天内: 'Invitation expiry must be within seven days',
  邀请权限超出可授予范围: 'Invitation permissions exceed the allowed scope',
  邮箱尚未验证: 'The email is not verified',
  邮箱格式无效: 'Invalid email address',
  阶段审核人没有审核权限: 'A stage reviewer lacks review permission',
  '需要 JSON 请求': 'A JSON request is required',
  需要已验证的用户身份: 'A verified identity is required',
  记录格式错误: 'Invalid record format',
  '单个分支最多包含 10000 条记录': 'A branch can contain at most 10000 records',
  '单个版本最多包含 10000 项变更': 'A version can contain at most 10000 changes',
  变更格式错误: 'Invalid change format',
  版本指纹与内容不一致: 'The version fingerprint does not match its content',
  分支上的版本必须是普通版本: 'Branch versions must be normal versions',
  主干起点: 'Main root',
  版本内容与其父版本不一致: 'The version content does not fit its parent version',
  记录标识格式错误: 'Invalid record ID',
  实体不受支持: 'Unsupported entity',
  字段格式错误: 'Invalid field format',
  字段不受支持: 'Unsupported field',
  字段值格式错误: 'Invalid field value format',
  数字必须有限: 'Numbers must be finite',
  '{v0} 日期格式错误': 'Invalid date format in {v0}',
  字段内容过长: 'The field value is too long',
  必填文本不能为空: 'Required text cannot be empty',
  名称必须唯一: 'The name must be unique',
  关联记录不存在: 'The referenced record does not exist',
  日期不能为空: 'The date is required',
  必须为文本: 'A text value is required',
  日期无效: 'Invalid date',
  必填项不能为空: 'A required value is missing',
  取值必须唯一: 'The value must be unique',
  必须为布尔值: 'A true or false value is required',
  必须为数字: 'A number is required',
  必须为整数: 'An integer is required',
  必须为非负数: 'The number must be nonnegative',
  数值小于允许的最小值: 'The number is below the allowed minimum',
  数值大于允许的最大值: 'The number is above the allowed maximum',
  数值不在允许的刻度上: 'The number is not on an allowed step',
  取值不在允许范围内: 'The value is not one of the allowed options',
  电话号码格式无效: 'Invalid phone number',
  链接格式无效: 'Invalid URL',
  链接协议不受支持: 'Unsupported URL scheme',
  标识格式无效: 'Invalid identifier format',
  数据模式清单格式错误: 'Invalid data schema manifest',
  数据模式清单包含协作不支持的字段类型: 'The data schema manifest contains field types collaboration cannot store',
  // ADMIN-US-246：加密字段在修改单元里只有密文，提交通道放不下
  数据模式清单包含加密字段: 'The data schema manifest contains encrypted fields',
  数据模式版本必须递增: 'The data schema version must increase',
  主干数据不符合新的数据模式: 'Main does not satisfy the new data schema',
  数据模式不存在: 'Data schema not found',
  冲突选择重复: 'Duplicate conflict resolutions',
  '冲突位置已变化，请刷新预览': 'Conflict locations changed. Refresh the preview',
  自定义冲突值不能为空: 'A custom conflict value is required',
  拉取最新状态: 'Pull latest status',
  变更请求说明: 'Change request description',
  '目标分支：{v0}': 'Target branch: {v0}',
  查看评论锚定版本: 'View anchored comment version',
  讨论处理历史: 'Thread activity',
  变更请求详情: 'Change request details',
  版本: 'Versions',
  数据变更: 'Data changes',
  检查: 'Checks',
  版本历史: 'Version history',
  '来源版本的改动（尚未形成最终合并预览）': 'Source version changes (no final merge preview yet)',
  '尚未生成最终合并预览，检查未通过': 'No final merge preview yet; checks have not passed',
  变更类型: 'Change',
  新增: 'Added',
  修改: 'Modified',
  删除: 'Deleted',

  '（不存在）': '(absent)',
  '（空）': '(empty)',
  // 实体与字段标签：中文原文由宿主应用经 `mountCollaboration` 的 `labels` 提供（或取数据模式清单里声明的显示名），这里给出英文
  分类: 'Category',
  资产: 'Asset',
  维护记录: 'Maintenance record',
  名称: 'Name',
  说明: 'Description',
  状态: 'Status',
  购入价: 'Purchase price',
  购入日期: 'Purchase date',
  事项: 'Summary',
  费用: 'Cost',
  日期: 'Date',
  所属资产: 'Asset',
  // planning 夹具注册即进工作台（ADMIN-US-246）：项目与里程碑的实体与字段标签
  项目: 'Project',
  里程碑: 'Milestone',
  项目名: 'Project name',
  进行中: 'Active',
  点数: 'Points',
  截止: 'Due date',
  空: 'Empty',
  有: 'Yes',
  无: 'No',
  '{v0}（分叉）': '{v0} (fork)',
  另存为新分支: 'Save as new branch',
  类型: 'Type',
  记录: 'Record',
  数据: 'Data',
  '{v0}：{v1}': '{v0}: {v1}',
  变更请求: 'Change requests',
  变更请求标题: 'Change request title',
  创建变更请求: 'Create change request',
  '修订 {v0} · 作者 {v1}': 'Revision {v0} · Author {v1}',
  送审: 'Submit for review',
  取消订阅: 'Unsubscribe',
  订阅通知: 'Subscribe',
  历史合并预览与审核: 'Merge preview and review history',
  '{v0} · 策略 v{v1}': '{v0} · Policy v{v1}',
  三方合并预览: 'Three-way merge preview',
  '共同起点 B：{v0} · 来源 S：{v1} · 目标 T：{v2}': 'Base B: {v0} · Source S: {v1} · Target T: {v2}',
  '冲突：{v0} / {v1}': 'Conflict: {v0} / {v1}',
  整条记录: 'Whole record',
  '起点：{v0}': 'Base: {v0}',
  '来源：{v0}': 'Source: {v0}',
  '目标：{v0}': 'Target: {v0}',
  冲突处理: 'Resolution',
  待处理: 'Unresolved',
  采用来源: 'Use source',
  保留目标: 'Keep target',
  自定义: 'Custom',
  管理员: 'Admin',
  合并者: 'Merger',
  编辑者: 'Editor',
  审核者: 'Reviewer',
  只读成员: 'Viewer',
  '管理成员、权限与主干保护，并拥有合并者的全部能力':
    'Manage members, permissions and branch protection for main, plus everything a merger can do',
  '编辑、评论、审核，并能把修改合并到主干': 'Edit, comment and review, and merge changes into main',
  '编辑数据、推送自己的分支并送审，可以评论':
    'Edit data, push your own branches and submit them for review; can comment',
  '查看与评论，批准或退回修改，不能编辑': 'View and comment, approve or send back changes; cannot edit',
  只能查看: 'View only',
  会话已过期: 'Your session has expired',
  '未推送的修改只存在于此设备，不会丢失；联网并重新登录后继续':
    'Unpushed changes exist only on this device and will not be lost. Go online and sign in again to continue',
  当前离线: 'You are offline',
  '联网后可用；修改保留在此设备，联网后不会自动推送，需要再点一次「推送」':
    'Available once you are online. Changes stay on this device and are not pushed automatically; select “Push” again when online',
  联网后可用: 'Available once you are online',
  还没确认你在工作台的权限: 'Your permissions in the workbench are not confirmed yet',
  '联网后自动确认，确认后即可推送': 'They are confirmed automatically once you are online; then you can push',
  '你在工作台是{v0}，没有编辑权': 'You are {v0} in the workbench and cannot edit',
  需要修改时联系管理员: 'Ask an admin if you need to make changes',
  // 按角色显隐（ADMIN-US-242）：路由的门的无权访问页、授权未知的常驻说明与审核资格
  没有权限打开这个页面: "You don't have permission to open this page",
  '这个页面需要{v0}的角色。你当前是{v1}，可以请管理员调整你的角色':
    'This page needs the {v0} role. Your role is {v1}; ask an admin to change your role',
  '{v0}或{v1}': '{v0} or {v1}',
  还没取到你的权限: 'Your permissions have not loaded yet',
  '还没取到你在工作台的权限，联网后自动恢复，不需要刷新':
    'Your permissions in the workbench have not loaded yet. They load automatically once you are online; no need to reload',
  '还没取到你在工作台的权限：可以浏览，修改数据的入口都已关闭；联网后自动恢复':
    'Your permissions in the workbench have not loaded yet: you can browse, but everything that changes data is off until they load once you are online',
  你不在任何审批阶段的审核人名单里: 'You are not a reviewer in any approval stage',
  应用版本比工作台的数据旧: 'This app is older than the data in the workbench',
  '应用有更新，刷新页面后可用': 'An app update is available; reload the page to continue',
  工作台的数据还没升级到应用的版本: 'The data in the workbench has not been upgraded to this app version yet',
  '等部署方升级工作台，完成后自动恢复': 'Wait for the deployer to upgrade the workbench; it resumes automatically',
  正在推送: 'Pushing',
  正在拉取: 'Pulling',
  结束后可用: 'Available when it finishes',
  上一次发往云端的操作还没收到结果: 'The last operation sent to the cloud has not returned a result yet',
  '先确认它是否生效，或重试': 'Check whether it took effect, or retry',
  此分支已归档: 'This branch is archived',
  恢复分支后继续: 'Restore the branch to continue',
  '此分支已合并，不能再推送': 'This branch has been merged and cannot be pushed again',
  没有可推送的修改: 'There are no changes to push',
  保存修改后可推送: 'Save changes before pushing',
  已拉取: 'Pulled',
  服务暂时不可用: 'The service is temporarily unavailable',
  '推送没有完成：{v0}。修改仍保留在此设备，可以再推送一次':
    'Push did not finish: {v0}. Your changes are still on this device; you can push again',
  '拉取没有完成：{v0}。可以再拉取一次': 'Pull did not finish: {v0}. You can pull again',
  推送与拉取: 'Push and pull',
  拉取: 'Pull',
  推送: 'Push',
  同步中: 'Syncing',
  '待推送 {v0} 条记录，待拉取尚未检查': '{v0} records to push, pull not checked yet',
  '待推送 {v0} 条记录，待拉取 {v1} 个版本': '{v0} records to push, {v1} versions to pull',
  更多操作: 'More actions',
  检查更新: 'Check for updates',
  正在检查更新: 'Checking for updates',
  '有 {v0} 个待拉取的版本': '{v0} versions to pull',
  还读不到待拉取的版本数: 'The number of versions to pull is not available yet',
  '检查更新没有完成：{v0}。可以再检查一次': 'Checking for updates did not finish: {v0}. You can check again',
  '{v0}。{v1}': '{v0}. {v1}',
  '本机数据（未同步）': 'Local data (not synced)',
  新增后删除: 'Added then deleted',
  '推送到分支「{v0}」': 'Push to branch “{v0}”',
  '推送后工作台有查看权的成员都能看到这个版本；主干不变':
    'After pushing, members who can view the workbench see this version; main does not change',
  '共 {v0} 条记录': '{v0} records in total',
  显示更多: 'Show more',
  推送后云端不留这条记录: 'The cloud keeps no copy of this record after pushing',
  没有字段差异: 'No field differences',
  '、': ', ',
  '；': '; ',
  '{v0}（{v1}）': '{v0} ({v1})',
  '{v0}：{v1} → {v2}': '{v0}: {v1} → {v2}',
  '{v0} {v1}': '{v0} {v1}',
  '修改超过单次推送的上限（{v0} 项，最多 {v1} 项），这次没有推送；修改都在此设备':
    'The changes exceed the limit for one push ({v0} changes, at most {v1}); nothing was pushed and the changes stay on this device',
  '修改超过单次推送的上限（约 {v0} KiB，最多 {v1} KiB），这次没有推送；修改都在此设备':
    'The changes exceed the limit for one push (about {v0} KiB, at most {v1} KiB); nothing was pushed and the changes stay on this device',
  '推送结果未确认：{v0}。修改都在此设备，可以再推送一次':
    'The push result is unconfirmed: {v0}. The changes are on this device; you can push again',
  '推送没有完成：这条分支在另一台设备上已有新版本。修改都在此设备，可以在分支信息里「另存为新分支…」':
    'The push did not finish: this branch has a newer version from another device. The changes are on this device; you can use “Save as new branch…” in the branch details',
  '已推送 {v0} 项到分支「{v1}」，主干未变。{v2}': 'Pushed {v0} items to branch “{v1}”; main is unchanged. {v2}',
  '上次的推送已超过自动重试期限，请先核对云端版本；确认推送即按原请求再发一次':
    'The last push is past its automatic retry window. Check the cloud version first; confirming sends the original request again',
  '有未保存的输入：先在编辑界面里保存或取消，才能推送或切换分支':
    'Unsaved input: save or cancel it in the editor before pushing or switching branches',
  首次进入需要联网: 'The first visit needs a connection',
  需要重新登录验证: 'Sign in again to verify',
  载入失败: 'Loading failed',
  需要联网后重新登录: 'Connect to sign in again',
  当前: 'Current',
  说明已随上次存成的版本固定: 'The description was fixed when the version was saved',
  分支的起点不在主干的历史上: 'The branch base is not in the history of main',
  登记信息与云端的分支不一致: 'The registration does not match the branch in the cloud',
  '自定义结果（JSON 值）': 'Custom result (JSON value)',
  生成合并预览并检查: 'Generate and check merge preview',
  最终合并预览: 'Final merge preview',
  '合并预览 {v0} · 主干保护修订号 {v1} · {v2}': 'Merge preview {v0} · protection revision {v1} · {v2}',
  当前版本: 'Current version',
  '已过期，必须重新生成并审核': 'Stale: generate and review a new merge preview',
  '未解决冲突：{v0} · 检查错误：{v1}': 'Unresolved conflicts: {v0} · Check errors: {v1}',
  字段: 'Field',
  合并前: 'Before merge',
  合并后: 'After merge',
  '查看记录 {v0}': 'View record {v0}',
  '当前查看记录：{v0}': 'Viewing record: {v0}',
  查看最终完整数据: 'View final data',
  '{v0}：{v1}/{v2} {v3}': '{v0}: {v1}/{v2} {v3}',
  已满足: 'Complete',
  待批准: 'Awaiting approval',
  审核或撤销理由: 'Review or dismissal reason',
  '退回修改：{v0} — {v1}': 'Sent back: {v0} — {v1}',
  撤销此阻塞意见: 'Dismiss this blocking review',
  审批阶段: 'Approval stage',
  批准当前合并预览: 'Approve current merge preview',
  退回修改: 'Send back',
  合并到主干: 'Merge into main',
  讨论: 'Discussion',
  讨论筛选: 'Filter threads',
  全部: 'All',
  必须处理: 'Required',
  未解决: 'Unresolved',
  我参与的: 'Participated',
  '{v0}{v1} · {v2}': '{v0}{v1} · {v2}',
  '必须处理 · ': 'Required · ',
  已解决: 'Resolved',
  历史位置: 'Historical position',
  评论已删除: 'Comment deleted',
  编辑我的评论: 'Edit my comment',
  保存评论: 'Save comment',
  删除评论: 'Delete comment',
  回复: 'Reply',
  发送回复: 'Send reply',
  重新打开讨论: 'Reopen thread',
  标记已解决: 'Resolve thread',
  新评论: 'New comment',
  '记录标识（留空为变更请求讨论）': 'Record ID (empty for change request discussion)',
  '字段名（可选）': 'Field name (optional)',
  提及成员: 'Mention member',
  不提及: 'No mention',
  发表评论: 'Post comment',
  查看: 'View',
  评论: 'Comment',
  审核: 'Review',
  合并: 'Merge',
  成员管理: 'Manage members',
  成员与权限: 'Members and permissions',
  移除成员: 'Remove member',
  邀请邮箱: 'Invitation email',
  '邀请链接（发送给目标邮箱用户）': 'Invitation link (share with the invited user)',
  邀请已创建: 'Invitation created',
  关闭: 'Close',
  创建邀请链接: 'Create invitation link',
  重发邀请: 'Resend invitation',
  撤销邀请: 'Revoke invitation',
  阶段名称: 'Stage name',
  等待前面所有阶段: 'Wait for all previous stages',
  '审核人 ID（逗号分隔，留空为所有审核者）': 'Reviewer IDs (comma-separated; empty allows all reviewers)',
  删除阶段: 'Remove stage',
  添加审批阶段: 'Add approval stage',
  新阶段: 'New stage',
  保存主干保护: 'Save branch protection for main',
  // 主干保护：三档与审批阶段配置（ADMIN-US-243）
  '不需要审核。修改推送到分支并发起变更请求后，由有合并权的成员直接合并到主干；仍要通过检查、解决冲突并处理退回修改':
    'No review needed. After changes are pushed to a branch and a change request is opened, a member with merge permission merges it straight into main. Checks, conflicts and send-backs still apply',
  '修改先推送到分支并送审，至少一名不是作者的审核者批准后，由有合并权的成员合并；仍要通过检查、解决冲突并处理退回修改':
    'Changes are pushed to a branch and submitted for review. Once at least one reviewer who is not the author approves, a member with merge permission merges them. Checks, conflicts and send-backs still apply',
  '按阶段审核：可以设置阶段名、所需人数、指定审核人与先后，全部阶段满足后由有合并权的成员合并；仍要通过检查、解决冲突并处理退回修改':
    'Review in stages: set each stage’s name, required approvals, designated reviewers and order. Once every stage is satisfied, a member with merge permission merges. Checks, conflicts and send-backs still apply',
  '离线时不能修改主干保护，联网后可用':
    'Branch protection for main cannot be changed offline. It works again once you are online',
  '决定修改怎样进入主干：三档里选一档；需要更细的规则时选「多级审批」并配置审批阶段':
    'Decides how changes reach main: pick one of the three levels; for finer rules choose “Multi-stage approval” and configure approval stages',
  '修订 {v0}': 'Revision {v0}',
  '保存被拒：主干保护已在别处被修改（现为修订 {v0}）。你没保存的修改还在，载入最新后可以在其上重新修改':
    'Save rejected: branch protection for main was changed elsewhere (now revision {v0}). Your unsaved changes are still here. Load the latest to edit on top of it',
  '主干保护已在别处被修改（现为修订 {v0}）。你没保存的修改还在，但直接保存会被拒绝；载入最新后可以在其上重新修改':
    'Branch protection for main was changed elsewhere (now revision {v0}). Your unsaved changes are still here, but saving them as they are will be rejected. Load the latest to edit on top of it',
  载入最新: 'Load latest',
  '没有成员能批准变更请求：这一档下变更请求都得不到批准':
    'No member can approve change requests: no change request can be approved at this level',
  '能批准变更请求的只有 {v0} 1 人，{v0} 自己发起的变更请求在这一档下没有人能批准':
    'Only {v0} can approve change requests, so nobody can approve the change requests {v0} opens at this level',
  '去「邀请成员」邀请审核者、合并者或管理员': 'Go to “Invite a member” to invite a reviewer, merger or administrator',
  '到「成员与权限」调整角色': 'Adjust roles in “Members and permissions”',
  改为无需审核: 'Switch to No review required',
  '至多 20 个审批阶段': 'At most 20 approval stages',
  阶段名不能为空: 'The stage name cannot be empty',
  所需人数: 'Required approvals',
  '人数须为 1～100 的整数': 'Must be a whole number from 1 to 100',
  '多级审批至少要有一个审批阶段；不需要审核时选「无需审核」':
    'Multi-stage approval needs at least one approval stage. Choose “No review required” when no review is needed',
  '只等待这些阶段：{v0}': 'Waits only for these stages: {v0}',
  '指定审核人（不选即所有有审核权的成员）': 'Designated reviewers (none selected means every member who can review)',
  '（已没有审核权：移除他或恢复他的审核权后才能保存）':
    '(can no longer review: remove them or restore their review permission before saving)',
  '（没有审核权）': '(cannot review)',
  '已离开的成员 {v0}': 'Member who left {v0}',
  '（移除后才能保存）': '(remove before saving)',
  '合格审核者 {v0} 人，少于所需的 {v1} 人：这一阶段凑不齐批准，仍可以保存':
    '{v0} eligible reviewers, fewer than the {v1} required: this stage cannot collect enough approvals. You can still save',
  '合格审核者恰好 {v0} 人：他们自己发起的变更请求在这一阶段凑不齐人数（不能审核自己的变更请求）':
    'Exactly {v0} eligible reviewers: change requests they open cannot collect enough approvals at this stage (nobody reviews their own change request)',
  '指定审核人里有已没有审核权或已离开的成员：移除他们或恢复审核权后才能保存':
    'Some designated reviewers can no longer review or have left: remove them or restore their review permission before saving',
  没有改动: 'No changes',
  '主干保护仍为「{v0}」，审批阶段的配置会更新':
    'Branch protection for main stays “{v0}”; the approval stage settings will be updated',
  '主干保护将由「{v0}」改为「{v1}」': 'Branch protection for main changes from “{v0}” to “{v1}”',
  '这份配置与「{v0}」相同，保存后显示为「{v0}」': 'These settings match “{v0}”, so it shows as “{v0}” after saving',
  '将被替换掉的阶段：{v0}': 'Stages to be replaced: {v0}',
  '{v0} 条进行中的变更请求的合并预览与已有批准会过期，之后由分支所有者或有合并权的成员重新生成合并预览':
    'The merge previews and approvals of {v0} open change requests will expire; the branch owner or a member with merge permission then regenerates each merge preview',
  没有进行中的变更请求受影响: 'No open change request is affected',
  保存后通知工作台的其他成员: 'Other workbench members are notified after saving',
  确认保存: 'Confirm and save',
  '主干保护需要联网才能查看与修改，联网后自动载入':
    'Branch protection for main needs a connection to view and change. It loads automatically once you are online',
  '上次在线读取于 {v0}': 'Last read online at {v0}',
  '所需人数 {v0}': 'Required approvals {v0}',
  '指定审核人 {v0} 人': '{v0} designated reviewers',
  不限审核人: 'Any reviewer',
  '第 {v0} 阶段：{v1}': 'Stage {v0}: {v1}',
  不等待其他阶段: 'Does not wait for other stages',
  主干保护已调整: 'Branch protection for main changed',
  '{v0} 把主干保护由「{v1}」改为「{v2}」（修订 {v3}）':
    '{v0} changed branch protection for main from “{v1}” to “{v2}” (revision {v3})',
  退出账号: 'Sign out',
  确认或重试上次请求: 'Confirm or retry previous request',
  邮箱验证码登录: 'Sign in with email code',
  邮箱: 'Email',
  验证码: 'Verification code',
  发送验证码: 'Send code',
  登录: 'Sign in',
  邀请链接: 'Invitation link',
  接受邀请: 'Accept invitation',
  邀请链接格式错误: 'Invalid invitation link',
  邀请已接受: 'Invitation accepted',
  空分支: 'Empty branch',
  分支名称: 'Branch name',
  '打开分支：{v0}': 'Open branch: {v0}',
  名称不能为空: 'The name cannot be empty',
  主干: 'Main',
  离线可继续的分支: 'Branches you can continue offline',
  '离线分支：{v0}': 'Offline branch: {v0}',
  '离线时只能打开上次在线验证过、仍然解锁的本机分支；联网后才能推送与审核':
    'Offline you can only open local branches that were verified online and are still unlocked; push and review need a connection',
  '修改来自历史版本的恢复，推送后形成新的版本':
    'These changes come from restoring a past version; pushing creates a new version',
  '另存为新分支…': 'Save as new branch…',
  新分支名称: 'New branch name',
  '已保存的修改先存成版本，再另存为一条新分支；原分支与它的变更请求保持原来的云端版本，之后可以拉取跟随。':
    'Saved changes are first stored as a version, then saved as a new branch; the original branch and its change request keep their cloud version and can follow it after a pull.',
  '还没存成版本的修改会全部撤回，列表与表单回到这条分支上次存成的版本；已存成的版本不受影响。':
    'Changes not yet stored as a version are all reverted; lists and forms return to the last stored version of this branch. Stored versions are not affected.',
  '本机副本需要修复，修改没有丢': 'The local copy needs repair; your changes are not lost',
  离开工作台: 'Leave the workbench',
  另一个标签页正在拉取: 'Another tab is pulling',
  另一个标签页正在切换分支: 'Another tab is switching branches',
  另一个标签页正在进入工作台: 'Another tab is entering the workbench',
  另一个标签页正在从本机数据导入: 'Another tab is importing from local data',
  另一个标签页正在推送: 'Another tab is pushing',
  '另一个标签页已切换到分支：{v0}': 'Another tab switched to branch: {v0}',
  知道了: 'Got it',
  另一个标签页: 'Another tab',
  本页: 'This tab',
  '{v0}正在{v1}，结束后自动恢复': '{v0} is running: {v1}. This page resumes when it finishes',
  切换分支: 'Switch branches',
  从本机数据导入: 'Import from local data',
  '已进行 {v0} 秒': '{v0} seconds elapsed',
  '这张表单是在「{v0}」上打开的，另一个标签页已切到「{v1}」':
    'This form was opened on “{v0}”; another tab switched to “{v1}”',
  '切回「{v0}」': 'Switch back to “{v0}”',
  放弃输入并跟随: 'Discard input and follow',
  '放弃这张表单里未保存的输入，跟随到「{v0}」？放弃的输入不能恢复':
    'Discard the unsaved input in this form and follow to “{v0}”? Discarded input cannot be recovered',
  '刚才保存的记录（{v0} {v1}）存到了分支「{v2}」，保存没有回退':
    'The record you just saved ({v0} {v1}) was stored on branch “{v2}”. The save was not rolled back',
  '已拉取 {v0} 个主干版本': 'Pulled {v0} Main versions',
  已是最新: 'Already up to date',
  '合并：{v0}': 'Merged: {v0}',
  合并人: 'Merged by',
  作者: 'Author',
  '新增 {v0} 条、修改 {v1} 条、删除 {v2} 条记录': 'Records: {v0} added, {v1} changed, {v2} deleted',
  '还有 {v0} 个版本，可在历史里查看': '{v0} more versions are in the history',
  查看本次更新: 'Show updated records',
  '上次检查：{v0}': 'Last checked: {v0}',
  '正在显示旧主干加你的修改，还有 {v0} 个主干版本未并入':
    'Showing an older Main plus your changes; {v0} Main versions are not merged in yet',
  '可以继续修改并推送；合并时这些主干版本一并并入，同一字段的冲突在合并预览里选择':
    'You can keep editing and pushing. These Main versions are merged in when the branch is merged; conflicts on the same field are chosen in the merge preview',
  查看主干: 'View Main',
  正在进入工作台: 'Opening the workbench',
  浏览器不支持: 'Browser not supported',
  '这条分支建在更新的主干版本上：先点「拉取」拉取 {v0} 个主干版本，再打开它':
    'This branch starts from a newer Main version: click “Pull” to pull {v0} Main versions first, then open it',
  '这条分支在另一台设备上推送了 {v0} 个版本，本机也有 {v1} 项云端没有的修改':
    'This branch got {v0} versions pushed from another device, and this device has {v1} changes that are not in the cloud',
  '下一步：用「另存为新分支…」把本机的内容另存成一条新分支，原分支随后再拉取就跟上云端':
    'Next: use “Save as new branch…” to keep what is on this device as a new branch; pulling again then brings the original branch up to date',
  '正在推送，结束后可以切换分支': 'A push is in progress; you can switch branches when it finishes',
  '正在拉取，结束后可以切换分支': 'A pull is in progress; you can switch branches when it finishes',
  已合并的分支只读: 'Merged branches are read-only',
  加载更早的分支: 'Load earlier branches',
  '新建分支…': 'New branch…',
  '改名…': 'Rename…',
  未取回: 'Not fetched',
  改名: 'Rename',
  保存名称: 'Save name',
  '当前有 {v0} 项未推送的修改，选择怎么处理': 'There are {v0} unpushed changes. Choose what to do with them',
  把这些修改带到新分支: 'Carry these changes to the new branch',
  留在原分支: 'Leave them on the current branch',
  '已推送分支上的修改不能带到新分支，可以留在原分支':
    'Changes on a pushed branch cannot be carried to a new branch; you can leave them on the original branch',
  已推送的分支不能在这里改名: 'A pushed branch cannot be renamed here',
  与我已有的分支重名: 'You already have a branch with this name',
  上次推送的结果尚未确认: 'The result of the last push is not confirmed yet',
  // 把已推送分支上的未推送修改带到新分支（ADMIN-US-273）：带不走时的说明与停用原因
  '上次推送的结果尚未确认，先重试或确认上次推送':
    'The result of the last push is not confirmed yet. Retry or confirm the last push first',
  '这些修改都没有带走，仍留在原分支上':
    'None of these changes were carried over; all of them stay on the original branch',
  '「{v0}」的修改依赖本分支已推送的内容': 'The change to “{v0}” depends on content already pushed on this branch',
  '「{v0}」的「{v1}」与本机主干不一致': '“{v1}” of “{v0}” differs from Main on this device',
  '「{v0}」与本机主干不一致': '“{v0}” differs from Main on this device',
  '可以改选「留在原分支」': 'You can choose “Leave them on the current branch” instead',
  '可以留在原分支，之后用「更新分支」处理': 'Leave them on the current branch, then resolve this with “Update branch”',
  没能把修改完整写到新分支: 'Could not write all of the changes to the new branch',
  '修改保存在此设备；推送后工作台有查看权的成员可以看到，合并后才进入主干':
    'Changes are saved on this device. After you push, members who can view the workbench can see them; they reach Main once merged',
  '已推送的版本成员可见；合并后才进入主干': 'Pushed versions are visible to members; they reach Main once merged',
  '这条分支的变更请求在审核中；再次推送会更新变更请求':
    'The change request for this branch is in review; pushing again updates the change request',
  '当前位置：主干': 'Current position: Main',
  '分支：{v0}': 'Branch: {v0}',
  仅在此设备: 'Only on this device',
  已推送: 'Pushed',
  审核中: 'In review',
  '未推送 {v0}': 'Unpushed {v0}',
  '落后 {v0}': 'Behind {v0}',
  '未推送 {v0} 条记录': '{v0} unpushed records',
  '落后 {v0} 个主干版本': '{v0} Main versions behind',
  '{v0}的修改': 'Changes by {v0}',
  找回的修改: 'Recovered changes',
  '从本机数据导入…': 'Import from local data…',
  '将 {v0} 条本机记录复制到 {v1} 的新分支': 'Copy {v0} local records into a new branch in {v1}',
  '本机数据保持原样；导入不会推送，也不会改动主干。':
    'Local data stays as it is. Importing does not push or change Main.',
  导入到新分支: 'Import to a new branch',
  '本次 {v0} 条，超过单个版本的上限 {v1} 条：请先在本机数据里分批整理后再导入':
    'This import has {v0} records, over the per-version limit of {v1}. Split them in local data before importing',
  '修改先存在分支上，推送后经变更请求合并才进入主干':
    'Changes stay on the branch; after you push, they reach Main once a change request is merged',
  '还没有分支：新建一条分支来修改数据': 'No branches yet: create one to change data',
  还没有打开的分支: 'No branch is open',
  '在左侧新建分支或打开已有分支；修改先存在分支上，推送后经变更请求合并才进入主干。':
    'Create a branch on the left or open an existing one. Changes stay on the branch; after you push, they reach Main once a change request is merged.',
  '同 ID 记录：{v0}；完整性或唯一性冲突：{v1}': 'Matching record IDs: {v0}; integrity or uniqueness conflicts: {v1}',
  '同 ID 记录将采用本机内容：{v0}': 'Local content will replace the record with the same ID: {v0}',
  取消: 'Cancel',
  历史与审计: 'History and audit',
  '{v0} 条审计事件': '{v0} audit events',
  加载更早的审计事件: 'Load earlier audit events',
  '正在加载…': 'Loading…',
  '父版本：{v0}': 'Parent version: {v0}',
  从此版本恢复为新分支的修改: 'Restore this version as changes on a new branch',
  '恢复 {v0}': 'Restore {v0}',
  '通知（{v0} 条未读）': 'Notifications ({v0} unread)',
  '较早的变更请求 {v0}': 'Earlier change request {v0}',
  '{v0} · {v1}': '{v0} · {v1}',
  已读: 'Read',
  未读: 'Unread',
  '在线成员：{v0}': 'Online members: {v0}',
  暂无: 'None',
  '验证码已发送，请检查邮箱': 'Code sent. Check your email.',
  '验证码已过期或无效，请重新获取': 'The code has expired or is invalid. Request a new one.',
  邮箱地址无效: 'The email address is invalid',
  '发送过于频繁，请稍后再试': 'Codes are being sent too often. Try again later.',
  '请求过于频繁，请稍后再试': 'Too many requests. Try again later.',
  '登录失败，请稍后重试': 'Sign-in failed. Try again later.',
  '退出失败，请刷新页面后重试': 'Sign-out failed. Reload the page and try again.',
  '已另存为新分支，原分支与变更请求保持云端版本':
    'Saved as a new branch. The original branch and change request keep their cloud version.',
  '会话已过期，请联网登录': 'Session expired. Connect to sign in.',
  '会话已过期，请重新登录': 'Session expired. Sign in again.',
  '上次请求记录损坏，已清理': 'The saved request record was corrupted and has been cleared.',
  '工作台里的修改已锁定，请重新验证身份与权限':
    'Changes in the workbench are locked. Verify your identity and permissions again.',
  '先确认或重试上次请求，再执行新的云端变更':
    'Confirm or retry the previous request before making another server change.',
  '邀请无效或登录邮箱不匹配，请切换账号': 'Invalid invitation or mismatched email. Switch accounts and try again.',
  协作服务尚未配置或响应格式不正确: 'The collaboration service is not configured or returned an invalid response.',
  加载更早的版本: 'Load earlier versions',
  重新发送上次请求: 'Resend previous request',
  放弃上次请求: 'Discard previous request',
  '待上传版本已超过回执保留期，请核对云端版本后确认推送':
    'Unsent versions are older than the receipt retention period. Check the cloud version, then confirm the push.',
  工作台与应用标识不能包含冒号: 'Workbench and application IDs cannot contain a colon',
  身份校验必须且只能配置一种签名密钥: 'Configure exactly one token signing key source',
  签名密钥地址格式错误: 'The signing key URL is invalid',
  '使用 JWKS 校验令牌时必须配置签发者': 'Configure the token issuer when verifying with JWKS',
  审计归档规则至少要按天数或按条数之一: 'An audit archive rule needs an age in days, a per-workbench count, or both',
  审计归档策略的取值不合法: 'An audit archive policy setting is invalid',
  '读取工作台数据失败，请稍后重试': 'Could not read workbench data. Try again later',
  先推送或放弃当前修改再恢复: 'Push or discard your current changes before restoring',
  工作台副本配置不正确: 'The workbench database is not configured correctly',
  '已把历史版本恢复为修改，推送后送审': 'The past version is now changes; push them, then submit for review',
  '已复制到分支，尚未推送': 'Copied into the branch; not pushed yet',
  '已放弃修改，分支回到上一个版本': 'Changes discarded; the branch is back at its last version',
  '所选版本不在这条分支的历史里，无法恢复':
    "The selected version is not in this branch's history and cannot be restored",
  '所选版本与当前共享版本相同，没有需要恢复的改动':
    'The selected version matches the current shared version; there is nothing to restore',
  '所选版本只在合并带进来的侧枝上，无法直接恢复':
    'The selected version only exists on a branch brought in by a merge and cannot be restored directly',
  '所选版本含有本应用不认识的数据，无法恢复':
    'The selected version contains data this app does not recognize and cannot be restored',
  放弃修改: 'Discard changes',
  无法在本机建立分支: 'Could not create the branch on this device',
  先在编辑界面里保存或取消未保存的输入: 'Save or cancel the unsaved input in the editor first',
  '本机历史与服务端不一致，无法导入云端版本':
    'The local history does not match the server, so cloud versions cannot be imported',
  确认放弃: 'Discard',
  加载更早的变更请求: 'Load earlier change requests',
  加载更早的通知: 'Load earlier notifications',
  '给每名成员选一个角色，保存前会写明这次改动的后果；移除成员会立即撤销他在工作台的全部权限':
    'Choose a role for each member. The confirmation spells out what the change does. Removing a member immediately revokes all of their permissions in the workbench',
  成员: 'Member',
  角色: 'Role',
  操作: 'Actions',
  你: 'You',
  '{v0} 的权限：{v1}': '{v0} permission: {v1}',
  '{v0} 的角色': 'Role of {v0}',
  '我的角色：{v0}': 'My role: {v0}',
  角色未知: 'Role unknown',
  '自定义…': 'Custom…',
  自定义权限: 'Custom permissions',
  查看权限必须保留: 'View permission is always kept',
  保存: 'Save',
  '离线时不能修改成员与权限，联网后可用':
    'You are offline, so members and permissions cannot be changed. This works again once you are online',
  '工作台里至少要保留一名管理员（六项权限俱全），要先把另一名成员设为管理员':
    'The workbench must keep at least one administrator who holds all six permissions. Make another member an administrator first',
  '成员与权限需要联网，联网后自动载入名单':
    'Members and permissions need a connection. The list loads automatically once you are online',
  '已被其他管理员修改，显示的是最新角色，你的操作没有生效；你的选择还在，核对后可以重新保存':
    'Another administrator changed this member first. The latest role is shown and your change did not apply. Your selection is kept, so you can save it again after checking',
  '已被其他管理员修改，显示的是最新角色，你的操作没有生效':
    'Another administrator changed this member first. The latest role is shown and your change did not apply',
  修改角色: 'Change role',
  确认修改: 'Confirm change',
  '{v0} 的角色将从「{v1}」改为「{v2}」': 'The role of {v0} changes from “{v1}” to “{v2}”',
  '新的权限：{v0}': 'New permissions: {v0}',
  '{v0} 将失去工作台的全部权限，账号仍可登录':
    '{v0} loses all permissions in the workbench. Their account can still sign in',
  '{v0} 将不能编辑与推送；对方设备上未推送的修改会保留':
    '{v0} will no longer be able to edit or push. Changes not yet pushed from their device are kept',
  '{v0} 设备上未推送的修改不会上传，锁定保留在那台设备上':
    'Changes not yet pushed from the device of {v0} will not be uploaded; they stay locked on that device',
  '{v0} 已有的批准会失效': 'Approvals {v0} has already given become invalid',
  '{v0} 已有的批准会失效；之后改回原角色，原来的批准也不会恢复':
    'Approvals {v0} has already given become invalid, and switching back to the old role does not restore them',
  '{v0} 是阶段「{v1}」的指定审核人，改后该阶段还剩 {v2} 名合格审核者':
    '{v0} is a designated reviewer of the “{v1}” stage. After this change the stage has {v2} qualified reviewers left',
  '{v0} 是阶段「{v1}」的指定审核人，移除后该阶段还剩 {v2} 名合格审核者':
    '{v0} is a designated reviewer of the “{v1}” stage. After removal the stage has {v2} qualified reviewers left',
  '阶段「{v0}」不限审核人，改后该阶段还剩 {v1} 名合格审核者':
    'The “{v0}” stage accepts any reviewer. After this change it has {v1} qualified reviewers left',
  '阶段「{v0}」不限审核人，移除后该阶段还剩 {v1} 名合格审核者':
    'The “{v0}” stage accepts any reviewer. After removal it has {v1} qualified reviewers left',
  '该阶段需要 {v0} 人批准，将没有足够的人能批准':
    'This stage needs {v0} approvals, so not enough people will be able to approve',
  去调整审批阶段: 'Adjust approval stages',
  保存后你将不能再管理成员与主干保护:
    'After saving you will no longer be able to manage members or branch protection for main',
  名下没有进行中的分支与变更请求: 'There are no branches or change requests in progress under their name',
  '名下有 {v0} 条进行中的分支、{v1} 条进行中的变更请求（已合并的不计入），不会自动处置：变更请求可以由有合并权的成员在变更请求页关闭；分支保持原状、内容不丢，分支移交随后提供':
    'They have {v0} branches and {v1} change requests in progress (merged ones are not counted). Nothing is handled automatically: a member with merge permission can close the change requests on the change requests page; branches stay as they are with their content intact, and handing them over will be provided later',
  确认移除: 'Remove member',
  '把链接发给 {v0}；对方用这个邮箱登录后即可接受邀请，链接 7 天内有效。':
    'Send this link to {v0}; they can accept after signing in with that email. The link is valid for 7 days.',
  复制链接: 'Copy link',
  已复制到剪贴板: 'Copied to clipboard',
  '浏览器不允许直接复制，已选中链接，请手动复制': 'The browser blocked copying. The link is selected; copy it manually',
  完成: 'Done',
  邀请成员: 'Invite a member',
  '为一个邮箱创建一次性邀请链接（7 天内有效）；对方用受邀邮箱登录后接受':
    'Create a one-time invitation link for an email (valid for 7 days); the invitee accepts after signing in with that email',
  授予权限: 'Permissions to grant',
  已接受: 'Accepted',
  已撤销: 'Revoked',
  已过期: 'Expired',
  待接受: 'Pending',
  邀请记录: 'Invitations',
  权限: 'Permissions',
  有效期至: 'Valid until',
  '第 {v0} 阶段': 'Stage {v0}',
  分支: 'Branch',
  通知: 'Notifications',
  在线: 'Online',
  离线: 'Offline',
  工作台: 'Workbench',
  还没有邀请记录: 'No invitations yet',
  '{v0} 人在线': '{v0} online',
  在线成员: 'Online members',
  '（你）': ' (you)',
  暂无成员在线: 'No one is online',
  '正在查看变更请求：{v0}': 'Viewing change request: {v0}',
  '正在查看记录：{v0}': 'Viewing record: {v0}',
  没有数据变化: 'No data changes',
  关闭提示: 'Dismiss',
  主干历史: 'Main history',
  '每次合并都在主干上形成一个版本；可以把任一版本恢复为新分支的修改，主干与历史都不会被改动':
    'Every merge forms a version on main. You can restore any version as changes on a new branch without changing main or its history',
  还没有任何合并: 'Nothing has been merged yet',
  审计日志: 'Audit log',
  时间: 'Time',
  操作者: 'Actor',
  动作: 'Action',
  详情: 'Details',
  查看原文: 'View raw details',
  这个版本的改动: 'Changes in this version',
  这个版本的完整数据: 'Full data at this version',
  '无需密码：用邮箱收到的验证码登录，在工作台里一起编辑、审核和合并数据':
    'No password needed: sign in with the code sent to your email to edit, review and merge data together in the workbench',
  '已识别邀请链接：用受邀邮箱登录后即可接受邀请':
    'Invitation link detected: sign in with the invited email to accept it',
  '6 位数字': '6-digit code',
  或: 'or',
  '正在连接认证服务…': 'Connecting to the sign-in service…',
  '离线时无法登录，联网后再试': 'You cannot sign in while offline. Try again once connected',
  暂时连不上认证服务: 'The sign-in service cannot be reached right now',
  重试: 'Retry',
  '订阅的变更请求有新动态、或有人在讨论里提及你时收到通知':
    'You get notified when a change request you follow changes or someone mentions you in a discussion',
  暂无通知: 'No notifications',
  '订阅一条变更请求，或等其他成员在讨论里提及你':
    'Subscribe to a change request, or wait for a teammate to mention you in a discussion',
  讨论里有新的意见或提及了你: 'New feedback or a mention in a discussion',
  你订阅的变更请求有新动态: 'A change request you follow has changed',
  未送审: 'Not submitted',
  待审核: 'In review',
  已关闭: 'Closed',
  已合并: 'Merged',
  选择一条变更请求查看详情: 'Select a change request to see its details',
  '分支推送之后，在「我的修改」页或分支菜单里送审；审核通过并通过检查后合并进主干。':
    'After a branch is pushed, submit it for review from My changes or the branch menu; it is merged into main once approved and checks pass.',
  '说明这次改了什么、为什么改': 'Describe what changed and why',
  '分支推送后发起，审核并通过检查后合并': 'Opened after a branch is pushed; merged once approved and checks pass',
  '还没有变更请求：分支推送之后，在「我的修改」页或分支菜单里送审':
    'No change requests yet: after a branch is pushed, submit it for review from My changes or the branch menu',
  '{v0} 发起 · 修订 {v1} · 目标：{v2} · 来源分支：{v3}':
    'Opened by {v0} · revision {v1} · target: {v2} · source branch: {v3}',
  检查全部通过: 'All checks passed',
  '有 {v0} 处冲突尚未处理：在「数据变更」里选择处理方式后重新生成合并预览':
    '{v0} conflicts are unresolved: choose how to resolve them under Data changes, then regenerate the merge preview',
  '按共同起点、来源与目标三个版本预览合并结果；有冲突时逐项选择处理方式，再生成合并预览并检查':
    'Preview the merge from the base, source and target versions; resolve each conflict, then generate and check the merge preview',
  '没有冲突：可以直接生成合并预览': 'No conflicts: you can generate the merge preview directly',
  起点: 'Base',
  来源: 'Source',
  目标: 'Target',
  '最终合并预览 {v0}': 'Final merge preview {v0}',
  查看记录: 'Go to record',
  '（不指定）': '(none)',
  审核与合并: 'Review and merge',
  尚未生成最终合并预览: 'No final merge preview yet',
  '没有审批阶段：仍要通过检查，且没有冲突与阻塞意见':
    'No approval stages: checks must still pass with no conflicts or blocking feedback',
  写给作者与其他审核者: 'Visible to the author and other reviewers',
  编辑: 'Edit',
  回复这条讨论: 'Reply to this discussion',
  没有符合筛选的讨论: 'No discussions match this filter',
  '对这条变更请求、某条记录或某个字段发表意见': 'Comment on this change request, a record or a field',
  批准: 'Approved',
  初始化工作台: 'Initialized workbench',
  创建邀请: 'Created invitation',
  更新成员权限: 'Updated member permissions',
  更新主干保护: 'Updated branch protection for main',
  登记数据模式: 'Registered data schema',
  新建分支: 'New branch',
  推送版本: 'Pushed versions',
  更改变更请求状态: 'Changed change request status',
  生成合并预览: 'Generated merge preview',
  撤销阻塞意见: 'Dismissed blocking feedback',
  回复讨论: 'Replied to discussion',
  编辑评论: 'Edited comment',
  处理讨论: 'Resolved or reopened discussion',
  阅读通知: 'Read notification',
  是: 'Yes',
  否: 'No',
  暂无记录: 'No records',
  查看变更请求: 'View change request',
  '已从当前地址读取邀请链接，确认后点「接受邀请」':
    'The invitation link was read from the current address. Check it and click Accept invitation',
  我的分支: 'My branches',
  '例如：采购电脑': 'e.g. Buy laptops',
  只读: 'Read-only',
  '本机记录 {v0} 条': '{v0} local records',
  '同 ID 记录 {v0} 条': '{v0} with the same ID',
  '冲突 {v0} 条': '{v0} conflicts',
  '你已不是工作台的成员，工作台里的修改已锁定': 'You are no longer a member of the workbench; its changes are locked',
  首次使用需要联网登录: 'Connect to sign in the first time',
  '账号：{v0}': 'Account: {v0}',
  已登录: 'Signed in',
  '离线 · 使用上次验证过的身份': 'Offline \u00b7 using the identity verified last time',
  '无需密码：用邮箱收到的验证码登录，登录后直接进入工作台':
    'No password needed: sign in with the code sent to your email and go straight to the workbench',
  '登录不会上传本机数据。工作台里的修改在会话确认前保持锁定。':
    'Signing in does not upload local data. Changes in the workbench stay locked until your session is confirmed.',
  去登录: 'Sign in',
  '登录状态已失效或已退出，重新登录后回到这里。':
    'You signed out or your session expired. Sign in again to come back here.',
  协作: 'Collaboration',
  设置: 'Settings',
  回到工作台: 'Back to the workbench',
  '这些数据只在此设备上，不会进入工作台，其他成员也看不到。':
    'This data stays on this device only — it never enters the workbench, and other members cannot see it.',
  先登录: 'Sign in first',
  进入工作台: 'open the workbench',
  '正在载入工作台…': 'Loading the workbench…',
  '此设备第一次进入工作台，正在载入主干；载入完成之前不显示记录':
    'This device is opening the workbench for the first time and is loading main; records appear once loading finishes',
  载入已暂停: 'Loading paused',
  载入没有完成: 'Loading did not finish',
  '已载入 {v0} 个版本': 'Loaded {v0} versions',
  '已载入 {v0} / 共 {v1} 个版本': 'Loaded {v0} of {v1} versions',
  工作台已可离线使用: 'The workbench is ready to use offline',
  先为每条同标识记录选择覆盖或跳过: 'Choose Overwrite or Skip for every record with the same ID first',
  '已导入到当前分支，尚未推送': 'Imported into the current branch; not pushed yet',
  '本机数据保持原样；导入的记录成为当前分支的修改，只在此设备、可以用「放弃修改」撤回，不会推送。':
    'Your device data stays as it is. Imported records become changes on the current branch: they stay on this device, can be withdrawn with Discard changes, and are not pushed.',
  导入到当前分支: 'Import into current branch',
  '没有要导入的记录：本机数据与当前分支相同': 'Nothing to import: your device data matches the current branch',
  '{v0}：{v1} 条': '{v0}: {v1} records',
  '{v0}：{v1} 条，工作台里没有这个实体，不导入':
    '{v0}: {v1} records. The workbench has no such entity, so they are not imported',
  覆盖: 'Overwrite',
  跳过: 'Skip',
  全部覆盖: 'Overwrite all',
  全部跳过: 'Skip all',
  '与当前分支同标识、内容不同的记录 {v0} 条：逐条或一次全部选择覆盖或跳过':
    '{v0} records have the same ID as records on the current branch but different content: choose Overwrite or Skip for each, or for all at once',
  '这些记录导入之后与其他记录不一致：需要在合并前改正，否则合并会被检查拦下':
    'After import, these records conflict with other records: correct them before merging, or the merge checks will block it',
  '将分 {v0} 批写入当前分支。': 'Written into the current branch in {v0} batches.',
  '超过单个版本的上限 {v0} 条：推送时超出的部分会分批上传。':
    'More than the {v0}-record limit for one version: the excess is uploaded in batches when you push.',
  '导入没有完成：已导入 {v0} 条，剩余 {v1} 条。关闭后再导入一次，只补剩余的记录':
    'Import did not finish: {v0} records imported, {v1} remaining. Close this and import again to add only the remaining records',
  '正在写入第 {v0} / {v1} 批，已导入 {v2} 条': 'Writing batch {v0} of {v1}; {v2} records imported',
  需要联网: 'Online connection required',
  '这个页面的内容从云端读取，离线时不发请求；恢复联网后即可查看。实体页离线照常可用。':
    'This page is read from the cloud, so no requests are sent while offline; it is available again once you are back online. Entity pages keep working offline.',
  '离线页面缓存失败：离线时可能打不开没访问过的页面，在线使用不受影响':
    'Pages could not be saved for offline use: while offline, pages you have not visited may not open. Online use is not affected',
  '恢复联网后点「重试」，从已载入的版本继续':
    'Once you are back online, select Retry to continue from the versions already loaded',
  另一个标签页的首次载入已中断: 'The first load in another tab was interrupted',
  '此设备的存储空间不足，载入停在这里：释放此设备的存储空间后点「重试」，从已载入的版本继续':
    'This device is out of storage space, so loading stopped here. Free up storage on this device, then select Retry to continue from the versions already loaded',
  '正在进入工作台…': 'Opening the workbench…',
  登录后进入工作台: 'Sign in to open the workbench',
  '上次请求还没有得到确认：可以按原请求确认结果或重试':
    'Your last request has not been confirmed yet: confirm its result or retry it with the original request',
  '上次请求已超过回执保留期，无法确认是否已生效，请核对工作台状态后重新发送或放弃':
    'Your last request is past the receipt retention period and its result cannot be confirmed. Check the workbench, then resend or discard it',
  我的修改: 'My changes',
  // 「我的修改」页（ADMIN-US-231）
  历史: 'History',
  需要处理: 'Needs attention',
  没有需要处理的事项: 'Nothing needs attention',
  '出路：{v0}': 'Ways forward: {v0}',
  还没有检查过更新: 'Not checked for updates yet',
  未推送的修改: 'Unpushed changes',
  没有未推送的修改: 'No unpushed changes',
  '保存的修改会列在这里，推送之前可以逐条核对': 'Saved changes appear here so you can review them before pushing',
  '你在工作台是{v0}，不能修改数据': 'You are {v0} in this workbench and cannot change data',
  '你现在是{v0}，修改保留在此设备；恢复编辑权后可以推送':
    'You are now {v0}. Your changes stay on this device and can be pushed once your edit permission is restored',
  修改详情: 'Change details',
  '选一条修改，查看字段的改前与改后': 'Select a change to see each field before and after',
  这条记录在上次未完成上传的版本里也有修改: 'This record also has changes in the version that did not finish uploading',
  '打开这条记录所在的实体页，只看这一条': 'Open the entity page filtered to this record',
  改前: 'Before',
  改后: 'After',
  返回: 'Back',
  返回列表: 'Back to list',
  继续载入: 'Load more',
  上次未完成上传的版本: 'Versions that did not finish uploading',
  '上次的推送已超过自动重试期限，请先核对云端版本；重试即按原请求再发一次':
    'The last push is past the automatic retry period. Check the cloud versions first; retrying sends the original request again',
  '存成于 {v0} · {v1} 条记录': 'Saved {v0} · {v1} records',
  '还没存成版本的修改会全部撤回，列表与表单回到这条分支上次存成的版本；放弃后不能恢复。':
    'All changes not yet saved as a version are reverted, and lists and forms return to the last version of this branch. This cannot be undone.',
  '将丢失 {v0} 条记录的修改：': 'Changes to {v0} records will be lost:',
  '（在上次未完成上传的版本里另有修改，放弃后仍计入待推送）':
    ' (also changed in the version that did not finish uploading; still counted as unpushed after discarding)',
  '上次未完成上传的版本不受影响，仍计入待推送':
    'Versions that did not finish uploading are not affected and still count as unpushed',
  '清单在你核对之后有变化，已换成最新的修改；核对后再点一次推送':
    'The list changed after you reviewed it and now shows the latest changes. Review it, then push again',
  推送说明: 'Push description',
  '推送到分支「{v0}」，工作台里有查看权的成员都能看到；主干不变':
    'Pushes to branch “{v0}”. Workbench members with view access can see it; main does not change',
  待拉取的版本: 'Versions to pull',
  当前分支: 'Current branch',
  '当前离线：显示的是离线前检查到的结果': 'Offline: showing what was found before going offline',
  '当前离线，联网后可以查看待拉取的版本': 'Offline. Go online to see the versions to pull',
  '另有 {v0} 个更早的版本': '{v0} earlier versions not shown',
  还有更早的版本: 'There are earlier versions',
  版本详情: 'Version details',
  '选一个待拉取的版本，查看它的说明、人物与时间': 'Select a version to pull to see its description, person and time',
  版本标识: 'Version ID',
  最近活动: 'Recent activity',
  '还没有推送、拉取或检查更新的记录': 'No pushes, pulls or update checks yet',
  成功: 'Succeeded',
  失败: 'Failed',
  '{v0} 条记录': '{v0} records',
  '{v0} 个版本': '{v0} versions',
  审计: 'Audit',
  主干保护: 'Main protection',
  还不是成员: 'Not a member yet',
  '这里是成员共享的工作台，需要由工作台的管理员邀请加入：把收到的邀请链接粘贴到下面即可加入。登录不会自动成为管理员。':
    'This is a workbench shared by its members. A workbench administrator has to invite you: paste the invitation link you received below to join. Signing in does not make you an administrator.',
  '修改已保存在此设备的一条分支上（分支芯片显示它的名字），推送之前只有你能看到':
    'Your change is saved on a branch on this device (the branch chip shows its name). Only you can see it until you push.',
  '已推送到云端的同一条分支，工作台的成员现在可以看到；送审并合并进主干后才成为正式数据':
    'Pushed to the same branch in the cloud; workbench members can see it now. It becomes official data once it is submitted for review and merged into main.',
  '已推送到云端的同一条分支，工作台的成员现在可以看到；请求合并、由有合并权的成员合并进主干后才成为正式数据':
    'Pushed to the same branch in the cloud; workbench members can see it now. It becomes official data once you request a merge and a member who can merge merges it into main.',
  '已推送到云端的同一条分支，工作台的成员现在可以看到；合并到主干后才成为正式数据':
    'Pushed to the same branch in the cloud; workbench members can see it now. It becomes official data once you merge it into main.',
  '这些是已进入主干的修改，拉取不会覆盖你未推送的修改':
    'These are changes already in main. Pulling never overwrites your unpushed changes.',
  无权访问: 'No access',
  '你已不是这个工作台的成员，此设备上的工作台副本已锁定。':
    'You are no longer a member of this workbench. The workbench copy on this device is locked.',
  '此设备还没有完成工作台的首次载入，联网后再进入。':
    'This device has not finished loading the workbench for the first time. Go online to open it.',
  '工作台在此设备上的数据已锁定：联网登录同一账号、确认仍是成员后解锁。':
    'The workbench data on this device is locked. Sign in to the same account online and confirm your membership to unlock it.',
  '这个浏览器缺少多标签页协调所需的能力（Web Locks），无法进入工作台。请换用较新的浏览器。':
    'This browser lacks the multi-tab coordination the workbench needs (Web Locks). Use a newer browser.',
  '工作台的首次载入没有完成，此设备上不显示载入了一半的数据。可以重试。':
    'The first load of the workbench did not finish. Partially loaded data is not shown on this device. You can retry.',
  粘贴工作台管理员发来的邀请链接: 'Paste the invitation link from a workbench administrator',
  接受工作台邀请: 'Accept a workbench invitation',
  '邀请链接由工作台管理员创建，只对受邀邮箱有效；接受后即进入工作台':
    'Invitation links are created by workbench administrators and work only for the invited email. Accepting opens the workbench',
  // 邀请：按角色、落地卡片一键加入（ADMIN-US-245）
  '邀请已失效，请管理员重新邀请': 'This invitation is no longer valid. Ask an administrator to invite you again',
  '邀请已过期，请管理员重发邀请': 'This invitation has expired. Ask an administrator to resend it',
  '邀请已被拒绝，如需加入请管理员重发邀请': 'This invitation was declined. To join, ask an administrator to resend it',
  邀请只能授予五个预设角色之一: 'An invitation can only grant one of the five preset roles',
  '对方已是工作台成员，要改角色请在「成员与权限」页调整':
    'This person is already a workbench member. To change their role, use “Members and permissions”',
  '正在查看邀请…': 'Checking the invitation…',
  '这份邀请已过期，请管理员重发邀请': 'This invitation has expired. Ask an administrator to resend it',
  '过期的邀请不能加入，也不能拒绝。': 'An expired invitation can be neither accepted nor declined.',
  '这份邀请已被拒绝，如需加入请管理员重发邀请':
    'This invitation was declined. To join, ask an administrator to resend it',
  '拒绝之后不会成为工作台的成员。': 'Declining does not make you a member of the workbench.',
  '这份邀请已失效，请管理员重新邀请': 'This invitation is no longer valid. Ask an administrator to invite you again',
  '失效的邀请不能加入，也不能拒绝。': 'An invalid invitation can be neither accepted nor declined.',
  查看邀请需要联网: 'Viewing an invitation needs a connection',
  '联网后会自动显示这份邀请，不会消耗它。':
    'The invitation appears automatically once you are online. It is not used up.',
  邀请人: 'Invited by',
  这份邀请的角色: 'Role in this invitation',
  '拒绝后这份邀请作废，需要管理员重发才能再加入。':
    'Declining voids this invitation. An administrator has to resend it before you can join.',
  确认拒绝: 'Confirm decline',
  加入: 'Join',
  拒绝: 'Decline',
  '邀请你加入工作台「{v0}」': 'You are invited to join the workbench “{v0}”',
  '你已是工作台「{v0}」的成员': 'You are already a member of the workbench “{v0}”',
  '当前角色：{v0}。这份邀请不会改变你的角色。': 'Your current role is {v0}. This invitation does not change your role.',
  '这份邀请无效，或不属于当前登录的邮箱': 'This invitation is invalid or does not belong to the signed-in email',
  '可以换用受邀的邮箱登录，或向发来链接的人索取最新的邀请链接。':
    'Sign in with the invited email, or ask whoever sent the link for the latest invitation link.',
  换用其他账号: 'Use another account',
  '没能确认是否已加入工作台，请重试；重试不会重复加入。':
    'We could not confirm whether you joined the workbench. Retry; retrying never joins twice.',
  '没能确认是否已拒绝这份邀请，请重试；重试只会拒绝一次。':
    'We could not confirm whether the invitation was declined. Retry; retrying declines it only once.',
  '暂时读不到这份邀请，请重试。': 'The invitation cannot be read right now. Retry.',
  结果未确认: 'Result not confirmed',
  查看邀请: 'View invitation',
  '这份邀请是升级前发出的自定义权限组合，重发时须改选一个角色':
    'This invitation was issued before the upgrade with a custom set of permissions. Pick a role to resend it',
  '对方已是成员，可以撤销这份邀请': 'The invitee is already a member. You can revoke this invitation',
  已拒绝: 'Declined',
  '每份邀请的角色与状态；明文链接只在创建或重发之后显示一次，这里不能再次显示':
    'Each invitation’s role and status. The link is shown once, right after creating or resending, and cannot be shown again here',
  '重发邀请：选择角色': 'Resend invitation: choose a role',
  '{v0} 邀请你加入工作台「{v1}」，角色是{v2}。\n打开链接查看并加入：{v3}\n链接在 {v4} 前有效，须用受邀邮箱登录（{v5}）。':
    '{v0} invited you to join the workbench “{v1}” as {v2}.\nOpen the link to review and join: {v3}\nThe link is valid until {v4}. Sign in with the invited email ({v5}).',
  邀请已生效: 'Invitation already created',
  '没能确认邀请是否已创建，请重试；重试不会重复创建。':
    'We could not confirm whether the invitation was created. Retry; retrying never creates it twice.',
  '邀请已经创建，但链接没能显示出来。请在「邀请记录」里点「重发邀请」生成新链接。':
    'The invitation was created, but its link could not be shown. Open “Invitations” and choose “Resend invitation” to generate a new link.',
  '把链接发给 {v0}；对方用受邀邮箱登录后，在落地卡片上加入或拒绝。链接 7 天内有效，关闭这个对话框后不能再显示。':
    'Send the link to {v0}. After signing in with the invited email they can join or decline on the invitation card. The link is valid for 7 days and cannot be shown again once this dialog is closed.',
  邀请文案: 'Invitation text',
  '浏览器不允许直接复制，已选中文字，请手动复制':
    'The browser does not allow copying directly. The text is selected; copy it manually',
  复制邀请文案: 'Copy invitation text',
  '为一个邮箱选一个角色并创建一次性邀请链接（7 天内有效）；对方用受邀邮箱登录后，在落地卡片上加入或拒绝':
    'Pick a role for one email and create a one-time invitation link (valid for 7 days). After signing in with the invited email, they join or decline on the invitation card',
  '不能授予自己没有的权限：{v0}': 'You cannot grant permissions you do not have: {v0}',
  '默认角色是{v0}（主干保护为「{v1}」），可以改选':
    'The default role is {v0} (main protection: {v1}). You can change it',
  '默认角色是{v0}（主干保护为「{v1}」），你没有{v2}，所以改为{v3}':
    'The default role is {v0} (main protection: {v1}), but you do not have {v2}, so {v3} is preselected',
  前往成员表里的这一行: 'Go to this row in the member table',
  查看权: 'View permission',
  编辑权: 'Edit permission',
  评论权: 'Comment permission',
  审核权: 'Review permission',
  合并权: 'Merge permission',
  成员管理权: 'Member management permission',
  无需审核: 'No review required',
  需要审核: 'Review required',
  多级审批: 'Multi-stage approval',
  '离线时不能创建、重发与撤销邀请，联网后可用':
    'Invitations cannot be created, resent or revoked offline. They work again once you are online',
  邀请被拒绝: 'Invitation declined',
  '受邀人拒绝了这份邀请，可以在「邀请记录」里重发':
    'The invitee declined this invitation. You can resend it from “Invitations”',
  拒绝邀请: 'Declined invitation',
  '粘贴邀请链接后会显示这份邀请的内容，由你决定加入或拒绝；邀请只对受邀邮箱有效':
    'Paste an invitation link to see what it offers, then decide whether to join or decline. An invitation only works for the invited email',
  // 需要处理：分叉、结果不确定与会话过期（ADMIN-US-232）
  放弃本机修改并跟上: 'Discard local changes and catch up',
  确认结果: 'Confirm result',
  重新发送: 'Resend',
  放弃: 'Discard',
  '云端新版本：{v0}': 'New version in the cloud: {v0}',
  '当前离线。联网后可用；离线时不会发出请求':
    'You are offline. Available once you are online; nothing is sent while offline',
  技术详情: 'Technical details',
  评论的修改: 'Comment edit',
  讨论的处理: 'Discussion resolution',
  审核结论: 'Review decision',
  审核结论的撤销: 'Review dismissal',
  成员的修改: 'Member change',
  主干保护的修改: 'Branch protection change',
  数据模式的修改: 'Data schema change',
  撤回邀请: 'Invitation revocation',
  变更请求的状态修改: 'Change request status change',
  合并预览的生成: 'Merge preview generation',
  登记分支: 'Branch registration',
  云端操作: 'Cloud operation',
  错误码: 'Error code',
  幂等键: 'Idempotency key',
  '{v0}已超过可自动确认的期限，结果无法确认：核对云端后重新发送，或放弃（版本仍留在此设备）':
    '{v0}: past the automatic confirmation window, so the result cannot be confirmed. Check the cloud, then resend or discard (the version stays on this device)',
  '{v0}已超过可自动确认的期限，结果无法确认：重新发送可能重复生效，先核对云端现状':
    '{v0}: past the automatic confirmation window, so the result cannot be confirmed. Resending may apply it twice, so check the cloud first',
  '服务端没有收到这次{v0}：可以按原请求重试':
    'The server never received this request ({v0}). You can retry the original request',
  '{v0}还没收到结果：可能已生效，也可能没有送到。确认结果，或按原请求重试':
    'No result yet for {v0}: it may have taken effect, or it may not have arrived. Confirm the result, or retry the original request',
  '网络中断：请求没有送到，联网后可以重试':
    'Network interrupted: the request did not get through. You can retry once you are online',
  '操作没有完成：发生了未预期的错误，可以再试一次':
    'The operation did not finish because of an unexpected error. You can try again',
  '这条分支上一次发往云端的操作还没收到结果：先在「我的修改」页的需要处理里确认结果或重试':
    'The last cloud operation on this branch has no result yet. First confirm the result or retry it under Needs attention on the My changes page',
  '当前离线：联网后再试，离线时不会发出请求':
    'You are offline. Try again once you are online; nothing is sent while offline',
  '已另存为新分支，原分支已跟上云端，原变更请求仍对应原分支；下一步是为新分支创建变更请求':
    'Saved as a new branch. The original branch now matches the cloud and its change request still points to it. Next: create a change request for the new branch',
  '已放弃本机修改，这条分支已跟上云端': 'Local changes discarded. This branch now matches the cloud',
  已放弃这条分支上未推送的修改: 'Unpushed changes on this branch discarded',
  '你已不是工作台的成员（被移出或被停用），账号仍保持登录。':
    "You're no longer a member of the workbench (removed or deactivated). You're still signed in.",
  '此设备保留并锁定了 {v0} 项未推送的修改。': 'This device kept and locked {v0} unpushed changes.',
  '当时表单里未保存的输入没有保留。': 'Unsaved input in the form at that time was not kept.',
  '重新被邀请加入后，这些修改解锁、可以继续：从邀请链接加入即可。':
    'If you are invited again, these changes unlock and you can continue: just join from the invitation link.',
  '这些修改只保存在此设备：退出不会删除它们，其他设备看不到；同一账号在此设备重新登录后仍在。':
    "These changes are saved only on this device: signing out doesn't delete them and other devices can't see them. They're still here when you sign in again with the same account on this device.",
  '{v0}：{v1} 项未推送的修改': '{v0}: {v1} unpushed changes',
  '当前离线，不能推送；退出后要联网登录才能再打开这些修改':
    "You're offline and can't push. After signing out you need to be online to sign in and open these changes again",
  先去推送: 'Push first',
  仍然退出: 'Sign out anyway',
  已推送的版本成员可见: 'Pushed versions are visible to members',
  '未推送 {v0} 项，只存在于此设备，其他设备与成员看不到':
    "{v0} unpushed, only on this device; other devices and members can't see them",
  '此设备的数据不会被浏览器自动清理；主动清除站点数据仍会丢失':
    "The browser won't clear this device's data automatically; clearing the site's data yourself still deletes it",
  浏览器可能在存储紧张或长期未使用时自动清理此设备的数据:
    "The browser may clear this device's data automatically when storage runs low or the site goes unused for a long time",
  '这条分支已合并，{v0} 项修改将在拉取时搬到一条以最新主干为起点的新分支':
    'This branch has been merged. {v0} changes will move to a new branch based on the latest main when you pull',
  '这条分支已合并，{v0} 项修改已搬到分支「{v1}」': 'This branch has been merged. {v0} changes moved to branch “{v1}”',
  '这条分支已合并，修改与主干新版本不一致，没有搬：{v0}。可先导出清单，回到主干后重新录入需要保留的修改，再放弃这些修改':
    'This branch has been merged, but your changes conflict with the new main versions and were not moved: {v0}. Export the list first, re-enter the changes you want to keep on main, then discard these changes',
  搬到新分支: 'Move to a new branch',
  查看搬到的分支: 'Open the new branch',
  '{v0}（合并后的修改）': '{v0} (changes after merge)',
  这条分支还没有合并: 'This branch has not been merged',
  '先拉取主干的新版本，再搬到新分支': 'Pull the new main versions first, then move to a new branch',
  没有可以关闭的条目: 'Nothing to close',
  '已把 {v0} 项修改搬到分支「{v1}」': 'Moved {v0} changes to branch “{v1}”',
  '修改与主干新版本不一致，没有搬；需要处理里写明了是哪几项':
    'The changes conflict with the new main versions and were not moved; Needs attention lists which ones',
  '已切到分支「{v0}」': 'Switched to branch “{v0}”',
  '这条分支已合并，它在此设备上的这些修改都会丢掉，不再计入未推送；放弃后不能恢复，主干与合并的结果不变，你回到「主干」。':
    'This branch has been merged. These changes on this device will be lost and no longer count as unpushed. This cannot be undone; main and the merge stay as they are, and you go back to main.',
  未推送的修改将在拉取时搬到一条以最新主干为起点的新分支:
    'Your unpushed changes will move to a new branch based on the latest main when you pull',
  '拉取后这些修改搬到一条新分支；与主干新版本不一致时在需要处理里导出或放弃':
    'Pulling moves these changes to a new branch; if they conflict with the new main versions, export or discard them in Needs attention',
  '此分支已合并，不能再推送；未推送的修改在拉取时搬到一条新分支，与主干新版本不一致时在需要处理里导出或放弃':
    'This branch has been merged and can no longer be pushed. Unpushed changes move to a new branch when you pull; if they conflict with the new main versions, export or discard them in Needs attention',
  '这条分支已合并，未推送的修改与主干新版本不一致、没有搬；用「查看主干」看合并后的数据，在需要处理里导出或放弃这些修改':
    'This branch has been merged, but your unpushed changes conflict with the new main versions and were not moved. Use “View main” to see the merged data, and export or discard these changes in Needs attention',
  '拉取后回到主干，看到合并后的数据': 'Pulling takes you back to main, where you see the merged data',
  '分支「{v0}」已合并': 'Branch “{v0}” has been merged',
  '有未保存的输入：先保存或取消，再拉取': 'You have unsaved input: save or cancel it, then pull',
  继续编辑: 'Keep editing',
  拉取后回到主干: 'Pull to go back to main',
  '此分支已合并，不能再推送；拉取后回到主干':
    'This branch has been merged and can no longer be pushed. Pull to go back to main',
  '这条分支已合并，未并入的主干版本含这次合并本身；拉取后回到主干，看到合并后的数据':
    'This branch has been merged, and the main versions not yet included contain that merge. Pull to go back to main and see the merged data',
  '已合并到主干，本机已在这次合并上；一并落地了之前没拉取的 {v0} 个主干版本':
    'Merged into main. This device is now on this merge, along with {v0} earlier main versions you had not pulled',
  '已合并到主干，本机已在这次合并上': 'Merged into main. This device is now on this merge',
  '工作台仍在其他标签页里开着：关闭那些标签页后重试':
    'The workbench is still open in other tabs: close those tabs and try again',
  '「此设备上的数据」没有打开：联网后再试': '"Data on this device" did not open: try again when online',
  '你现在没有编辑权：这些修改原样留在这条分支上，恢复编辑权后可以推送':
    'You no longer have edit access: these changes stay on this branch as they are and can be pushed once edit access is restored',
  你的角色已调整: 'Your role was changed',
  '{v0} 把你的角色由「{v1}」改为「{v2}」': '{v0} changed your role from "{v1}" to "{v2}"',
  '{v2} 把你改为{v0}：{v1} 项未推送的修改仍保留在此设备，恢复编辑权后即可推送；不再需要时可以放弃这些修改':
    '{v2} made you {v0}: {v1} unpushed changes are still kept on this device and can be pushed once edit access is restored; if you no longer need them, you can discard them',
  '不再需要时，可以到「此设备上的数据」移除这份副本。':
    'If you no longer need it, you can remove this copy in "Data on this device".',
  去推送: 'Go push',
  '有 {v0} 项修改已在此设备上停留 {v1} 天未推送，只存在于此设备':
    '{v0} changes have stayed unpushed on this device for {v1} days and exist only here',
  稍后: 'Later',
  进入工作台后才能导出修改清单: 'Enter the workbench to export the change list',
  '标签页「{v0}」有未保存的输入：先在那里保存或取消，再退出':
    'The tab "{v0}" has unsaved input: save or cancel it there, then sign out',
  此设备上的数据: 'Data on this device',
  此设备的存储不支持移除工作台副本: "This device's storage can't remove the workbench copy",
  移除工作台副本: 'Remove workbench copy',
  移除本机数据: 'Remove local data',
  清除此账号的本机记录: "Clear this account's records on this device",
  移除失败: 'Removal failed',
  '只列出当前账号在此设备上的数据；其他账号的数据不在这里。':
    "Only the current account's data on this device is listed; other accounts' data isn't shown here.",
  '本站点共占用约 {v0} MB（整个站点的估算，不是单个副本）':
    'This site uses about {v0} MB (an estimate for the whole site, not one copy)',
  此设备上没有当前账号的数据: 'There is no data for the current account on this device',
  本机数据: 'Local data',
  未同步: 'Not synced',
  '工作台副本：{v0}': 'Workbench copy: {v0}',
  '未推送 {v0} 项': '{v0} unpushed',
  已锁定: 'Locked',
  正常: 'Normal',
  '上次打开：{v0}': 'Last opened: {v0}',
  还没有打开过: 'Not opened yet',
  '移除未完成：{v0}。副本与本机记录保持原样，仍可打开；关闭仍占用它的标签页后重试':
    "Removal didn't finish: {v0}. The copy and its records are unchanged and can still be opened; close the tabs still using it, then retry",
  移除: 'Remove',
  '失败：{v0}。关闭其他标签页后从这一项重试': 'Failed: {v0}. Close other tabs, then retry from this step',
  '标签页「{v0}」有未保存的输入：先在那里保存或取消，再移除':
    'The tab "{v0}" has unsaved input: save or cancel it there, then remove',
  已从此设备移除工作台副本: 'Workbench copy removed from this device',
  '标签页「{v0}」有未保存的输入': 'The tab "{v0}" has unsaved input',
  全部移除并退出: 'Remove all and sign out',
  '移除后此设备上不再有这个工作台的数据，无法恢复；云端的数据不受影响。':
    "After removal this device no longer has this workbench's data and it can't be recovered; cloud data isn't affected.",
  '将永久丢失 {v0} 项未推送的修改': '{v0} unpushed changes will be lost permanently',
  '有 {v0} 个标签页开着工作台，移除时它们会离开':
    '{v0} tabs have the workbench open; they will leave it when you remove',
  '当前离线：移除后再次进入工作台需要联网':
    "You're offline: after removal you need to be online to enter the workbench again",
  '移除当前账号在此设备上的全部数据后退出账号，移除后无法恢复。':
    "Removes all of the current account's data on this device, then signs out. This can't be undone.",
  '工作台副本「{v0}」：将永久丢失 {v1} 项未推送的修改':
    'Workbench copy "{v0}": {v1} unpushed changes will be lost permanently',
  '本机数据：未同步，移除后无法恢复': "Local data: not synced and can't be recovered after removal",
  此前版本留下的设备共用本机库不在移除范围: 'The shared local database left by earlier versions is not removed',
  先去备份: 'Back up first',
  '可能还有标签页没有应答（例如被浏览器挂起的后台标签页），其中未保存的输入在退出后会丢失':
    'Some tabs may not have answered (for example background tabs the browser suspended); their unsaved input is lost when you sign out',
  工作台副本已移除: 'Workbench copy removed',
  '此设备上的工作台副本已移除，页面不会自动重新载入。需要时点「重新载入」，从云端重新载入工作台。':
    'The workbench copy on this device was removed and the page won\'t reload by itself. Click "Reload" to load the workbench from the cloud again.',
  重新载入: 'Reload',
  导出修改清单: 'Export change list',
  修改清单: 'changes',
  实体: 'Entity',
  '你现在是{v0}：{v1} 项未推送的修改仍保留在此设备，恢复编辑权后即可推送；不再需要时可以放弃这些修改':
    'You are now {v0}: {v1} unpushed changes are still kept on this device and can be pushed once edit access is restored. Discard them if you no longer need them',
  '这条分支在此设备上的修改与没推送的版本都会丢掉，回到云端已确认的版本；放弃后不能恢复，你的角色不变。其他分支上的修改不受影响。':
    "This branch's changes and unpushed versions on this device will be lost and it returns to the version confirmed in the cloud. This can't be undone and your role doesn't change. Changes on other branches are not affected.",
  '这条分支在本机已有变化，无法按原请求重试':
    'This branch has changed on this device, so the original request cannot be retried',
  还没进入工作台: 'You have not entered the workbench yet',
  '已另存为新分支「{v0}」，原分支已跟上云端，原变更请求仍对应原分支。下一步：为新分支创建变更请求':
    'Saved as new branch "{v0}". The original branch now matches the cloud and its change request still points to it. Next: create a change request for the new branch',
  '已放弃本机修改，分支「{v0}」已跟上云端': 'Local changes discarded. Branch "{v0}" now matches the cloud',
  '已放弃确认这次{v0}；没有向服务端发送任何内容':
    'Stopped confirming this request ({v0}). Nothing was sent to the server',
  '{v0}已完成': '{v0}: done',
  云端版本: 'Cloud version',
  本机记下的云端版本: 'Cloud version recorded on this device',
  '推送结果未确认：{v0}。修改都在此设备；在「我的修改」页的需要处理里确认结果或重试':
    'Push result not confirmed: {v0}. Your changes are on this device; confirm the result or retry under Needs attention on the My changes page',
  '推送没有完成：这条分支在另一台设备上已有新版本。修改都在此设备；在「我的修改」页的需要处理里另存为新分支，或放弃本机修改并跟上':
    'Push did not finish: this branch already has a new version from another device. Your changes are on this device; under Needs attention on the My changes page, save them as a new branch or discard them and catch up',
  '推送没有完成：登录已失效。重新登录后回到这里，可以在「我的修改」页重试上次未完成上传的版本':
    'Push did not finish: your sign-in expired. Sign in again to come back here, then retry the unfinished version on the My changes page',
  '没有完成：{v0}': 'Not finished: {v0}',
  '正在处理另一项，结束后可用': 'Another item is being handled. Available when it finishes',
  '先在分支菜单里切到分支「{v0}」，再在这里处理':
    'Switch to branch "{v0}" in the branch menu first, then handle it here',
  '这条分支上一次发往云端的操作还没收到结果：先确认结果或重试那一条':
    'The last cloud operation on this branch has no result yet. Confirm or retry that item first',
  '将把这条分支上 {v0} 项未推送的修改上传成一条新分支，并切到新分支；新分支一经上传，工作台里有查看权的成员都能看到。原分支随后跟上云端，原变更请求仍对应原分支。':
    'The {v0} unpushed changes on this branch will be uploaded as a new branch, and you will switch to it. Once uploaded, every workbench member with read access can see the new branch. The original branch then catches up with the cloud, and its change request still points to it.',
  '这条分支在此设备上的修改与没推送的版本都会丢掉，分支跟上云端；云端这条分支上的版本保留。放弃后不能恢复，不会向云端发送任何修改。':
    'The changes and unpushed versions of this branch on this device will be lost and the branch catches up with the cloud; the versions of this branch in the cloud are kept. This cannot be undone, and nothing is sent to the cloud.',
  放弃并跟上: 'Discard and catch up',
  '这次{v0}可能已经生效：重新发送可能让它重复生效（例如重复发表同一条评论）。先查看云端现状再决定。':
    'This request ({v0}) may already have taken effect. Resending may apply it twice (for example, posting the same comment twice). Check the cloud before you decide.',
  查看该讨论: 'View the discussion',
  这条分支上一次发往云端的操作还没收到结果: 'The last cloud operation on this branch has no result yet',
  '在「我的修改」页的需要处理里确认结果或重试':
    'Confirm the result or retry under Needs attention on the My changes page',
  此分支已分叉: 'This branch has diverged',
  '在「我的修改」页的需要处理里另存为新分支，或放弃本机修改并跟上':
    'Under Needs attention on the My changes page, save as a new branch, or discard local changes and catch up',
  '当前离线，重新登录需要先联网': 'You are offline; signing in again needs a connection',
  重新登录: 'Sign in again',
  需要先联网才能重新登录: 'Connect to the internet to sign in again',
  前往需要处理: 'Go to Needs attention',
  '需要处理 {v0} 项': '{v0} need attention',
  '错误码：{v0}': 'Error code: {v0}',
  '上次推送没有完成：修改都在此设备，可以在「我的修改」页的「上次未完成上传的版本」里重试':
    'Your last push did not finish. Your changes are on this device; retry it under Versions that did not finish uploading on the My changes page',
  // 一步送审与请求合并（ADMIN-US-262）：主动作、送审对话框、停用原因、结果提示与变更请求页的撤回、重新打开
  推送并送审: 'Push and submit for review',
  请求合并: 'Request merge',
  推送并请求合并: 'Push and request merge',
  '送审分支「{v0}」': 'Submit branch “{v0}” for review',
  '请求合并分支「{v0}」': 'Request merge of branch “{v0}”',
  '目标：主干': 'Target: main',
  标题不能为空: 'The title cannot be empty',
  '推送后工作台成员可见，审核的是推送之后的版本':
    'After the push, workbench members can see these changes; the review covers the pushed versions',
  '推送后工作台成员可见，合并的是推送之后的版本':
    'After the push, workbench members can see these changes; the merge covers the pushed versions',
  '审核的是已推送的 {v0} 个版本，截至 {v1}': 'The review covers the {v0} pushed versions, up to {v1}',
  '合并的是已推送的 {v0} 个版本，截至 {v1}': 'The merge covers the {v0} pushed versions, up to {v1}',
  '审核的是已推送的版本，截至 {v0}': 'The review covers the pushed versions, up to {v0}',
  '合并的是已推送的版本，截至 {v0}': 'The merge covers the pushed versions, up to {v0}',
  '本机还有 {v0} 项未推送的修改，不纳入这次送审':
    '{v0} unpushed changes on this device are not included in this submission',
  工作台里有查看权的成员都能看到这条变更请求: 'Workbench members with view access can see this change request',
  '送审后合并预览随即生成，审核者批准之后才能合并':
    'The merge preview is generated on submission; it can be merged once a reviewer approves',
  '不需要批准，由有合并权的成员合并': 'No approval is needed; a member with merge permission merges it',
  还有未推送的修改: 'There are unpushed changes',
  '先推送，再合并到主干': 'Push first, then merge into main',
  这条分支还没有可合并的修改: 'This branch has no changes to merge yet',
  保存并推送修改后可合并到主干: 'Save and push your changes to merge into main',
  没有可送审的修改: 'There are no changes to submit for review',
  保存修改后可送审: 'Save your changes to submit them for review',
  '联网后可用；不会排队，联网后需要再点一次':
    'Available when online; it is not queued, so click it again once you are back online',
  '修改在确认之后有变化，已按最新的修改重读，请再确认一次':
    'The changes were edited after you confirmed. They were reloaded; confirm once more',
  '分支在确认之前有了新的版本，已按云端重读，请核对后再确认':
    'The branch got a new version before you confirmed. It was reloaded from the cloud; check it and confirm again',
  '这条分支已有审核中的变更请求，已为你打开它': 'This branch already has a change request in review; it is open now',
  审核中的变更请求与合并预览已随这次推送更新:
    'The change request in review and its merge preview were updated by this push',
  '下一步：{v0}': 'Next: {v0}',
  '已送审，变更请求进入审核中': 'Submitted for review; the change request is now in review',
  '已请求合并，变更请求进入审核中': 'Merge requested; the change request is now in review',
  '{v0}。合并预览有 {v1} 处冲突、{v2} 项检查不通过：可以先讨论，处理完才能批准与合并':
    '{v0}. The merge preview has {v1} conflicts and {v2} failed checks: you can discuss them now; approval and merge wait until they are resolved',
  '送审结果未确认：{v0}。在「我的修改」页的需要处理里确认结果或重试':
    'The submission result is unconfirmed: {v0}. Confirm the result or retry under Needs attention on My changes',
  '送审没有完成：{v0}。已推送的版本留在分支上，可以再送审一次':
    'The submission did not finish: {v0}. The pushed versions stay on the branch; you can submit again',
  撤回: 'Withdraw',
  重新打开: 'Reopen',
  // 一键合并到主干（ADMIN-US-262 步骤四）：对话框的合并模式、结果提示与服务端的裁决
  '合并分支「{v0}」到主干': 'Merge branch “{v0}” into main',
  '将进入主干的 {v0} 条记录': '{v0} records will enter main',
  '不需要批准，确认即合并进主干': 'No approval is needed; confirming merges it into main',
  '合并后分支「{v0}」归档': 'After the merge, branch “{v0}” is archived',
  '与主干有同字段冲突：先更新分支，再合并到主干':
    'There are same-field conflicts with main: update the branch first, then merge into main',
  '合并之后有检查不通过：修改后再推送，或先更新分支':
    'Checks would fail after the merge: fix the changes and push again, or update the branch first',
  '分支上的修改已全部在主干上，没有可合并的修改':
    'Every change on this branch is already on main; there is nothing to merge',
  '没有合并权，不能直接合并到主干：请求合并，由有合并权的成员合并':
    'You do not have merge permission, so you cannot merge into main directly: request a merge and a member with merge permission merges it',
  '主干保护需要审核，请先送审': 'Main protection requires review; submit the branch for review first',
  '已将分支「{v0}」合并到主干。拉取之后在本机主干看到这个版本':
    'Branch “{v0}” was merged into main. Pull to see this version in main on this device',
  '合并到主干的结果未确认：{v0}。在「我的修改」页的需要处理里确认结果或重试':
    'The merge into main is unconfirmed: {v0}. Confirm the result or retry under Needs attention on My changes',
  '合并到主干没有完成：{v0}': 'The merge into main did not finish: {v0}',
  '合并到主干没有完成：与主干有 {v0} 处同字段冲突（{v1}）。先更新分支，再合并到主干':
    'The merge into main did not finish: {v0} same-field conflicts with main ({v1}). Update the branch first, then merge into main',
  '合并到主干没有完成：合并之后有 {v0} 项检查不通过（{v1}）。修改后再推送，或先更新分支':
    'The merge into main did not finish: {v0} checks would fail after the merge ({v1}). Fix the changes and push again, or update the branch first',
  '{v0} 等': '{v0}, and more',
  '分支在云端有此设备还没有的版本：先拉取，再合并到主干':
    'The branch has versions in the cloud that this device does not have yet: pull first, then merge into main',
  // 预览待刷新、打开即重算与三类通知（ADMIN-US-262 步骤三）
  预览待刷新: 'Preview needs refresh',
  刷新合并预览: 'Refresh merge preview',
  '正在刷新合并预览…': 'Refreshing the merge preview…',
  '主干的新版本与这条分支有冲突，等待分支所有者处理':
    'The new version of main conflicts with this branch; waiting for the branch owner to resolve it',
  '等待分支所有者、审核者或有合并权的成员打开这条变更请求，合并预览随之刷新':
    'Waiting for the branch owner, a reviewer or a member with merge permission to open this change request; the merge preview is refreshed then',
  '合并预览待刷新，刷新之后才能批准与合并':
    'The merge preview needs a refresh; approval and merge are available once it is refreshed',
  按所选重新生成合并预览: 'Regenerate the merge preview with these choices',
  '按共同起点、来源与目标三个版本预览合并结果；有冲突时逐项选择处理方式，按所选重新生成合并预览':
    'Preview the merge from the base, source and target versions; when there are conflicts, choose how to resolve each one and regenerate the merge preview with your choices',
  '没有冲突：合并预览自动生成，不需要手动操作': 'No conflicts: the merge preview is generated automatically',
  '冲突：{v0}': 'Conflict: {v0}',
  '检查不通过：{v0}：{v1}': 'Failed check: {v0}: {v1}',
  '分支所有者更新分支，或由分支所有者、有合并权的成员在「数据变更」里逐项选择处理方式':
    'The branch owner updates the branch, or the branch owner or a member with merge permission chooses how to resolve each conflict under Data changes',
  分支所有者修改后再推送: 'The branch owner fixes it and pushes again',
  '合并预览有 {v0} 处冲突：由分支所有者更新分支，或由分支所有者、有合并权的成员在「数据变更」里逐项选择处理方式':
    'The merge preview has {v0} conflicts: the branch owner updates the branch, or the branch owner or a member with merge permission chooses how to resolve each one under Data changes',
  '合并预览有 {v0} 项检查不通过：由分支所有者修改后再推送':
    'The merge preview has {v0} failed checks: the branch owner fixes them and pushes again',
  请你审核这条变更请求: 'You were asked to review this change request',
  请你合并这条变更请求: 'You were asked to merge this change request',
  你批准或退回修改过的变更请求有了新版本: 'A change request you approved or sent back has a new version',
  '有人请你审核或合并、你审核过的变更请求有了新版本、订阅的变更请求有新动态，或有人在讨论里提及你时收到通知':
    'Notifications arrive when you are asked to review or merge, when a change request you reviewed has a new version, when a change request you follow has updates, or when someone mentions you in a discussion',
  // 退回修改与必须处理的讨论按分支延续（ADMIN-US-262 步骤五，AC#13）：变更请求页的合并条件与一键合并被拒的提示写明拦在哪一条上
  这条分支上另一条变更请求的退回修改尚未解除:
    'A send-back on another change request on this branch is still unresolved',
  这条分支上另一条变更请求的必须处理讨论尚未解决:
    'A required discussion on another change request on this branch is still unresolved',
  '在变更请求「{v0}」（{v1}）上': 'On change request “{v0}” ({v1})',
  打开这条变更请求: 'Open this change request',
  '{v0} 条必须处理的讨论未解决': '{v0} required discussions are unresolved',
  '合并到主干没有完成：拦在{v0}上。处理之后再合并':
    'The merge into main did not finish: it is blocked by {v0}. Resolve them, then merge',
  '变更请求「{v0}」的退回修改与必须处理的讨论': 'the send-back and required discussions on change request “{v0}”',
  '变更请求「{v0}」的退回修改': 'the send-back on change request “{v0}”',
  '变更请求「{v0}」的必须处理的讨论': 'the required discussions on change request “{v0}”',
  // 另存为新分支沿来源链延续（ADMIN-US-262 AC#14）：拦截项在另存前的原分支上时连分支名一起写明
  另存前的原分支上还有未解除的退回修改: 'The branch this one was saved from still has an unresolved send-back',
  另存前的原分支上还有未解决的必须处理讨论:
    'The branch this one was saved from still has unresolved required discussions',
  '在分支「{v0}」的变更请求「{v1}」（{v2}）上': 'On change request “{v1}” ({v2}) of branch “{v0}”',
  '分支「{v0}」的变更请求「{v1}」的退回修改与必须处理的讨论':
    'the send-back and required discussions on change request “{v1}” of branch “{v0}”',
  '分支「{v0}」的变更请求「{v1}」的退回修改': 'the send-back on change request “{v1}” of branch “{v0}”',
  '分支「{v0}」的变更请求「{v1}」的必须处理的讨论':
    'the required discussions on change request “{v1}” of branch “{v0}”',
  // 审核中再推送（ADMIN-US-262 AC#5）：变更请求页写明本机还有几项未推送，推送确认条写明会更新审核中的变更请求
  '本机还有 {v0} 项未推送，审核的仍是已推送的版本':
    'This device has {v0} unpushed changes; the review still covers the pushed versions',
  '推送会更新审核中的变更请求：合并预览随之重新生成，已有的批准要重新给出':
    'Pushing updates the change request under review: its merge preview is regenerated and existing approvals must be given again',
  // 来源链的深度上限（RV-01a239c809df74599b501219fa5b274d）：合并与一键合并被拒、变更请求页的合并停用原因
  '来源链过长（超过 100 层），无法合并':
    'The chain of branches this one was saved from is too long (more than 100 levels), so it cannot be merged'
};
/** 中文消息表，供应用的 i18n 运行时注册：消息键为 `collaboration.<中文原文>`，值就是中文原文。 */
export const collaborationZhMessages = Object.fromEntries(
  Object.keys(collaborationEnglish).map(key => [`collaboration.${key}`, key])
);
/** 英文消息表，供应用的 i18n 运行时注册：消息键为 `collaboration.<中文原文>`，值是英文译文。 */
export const collaborationEnMessages = Object.fromEntries(
  Object.entries(collaborationEnglish).map(([key, value]) => [`collaboration.${key}`, value])
);
