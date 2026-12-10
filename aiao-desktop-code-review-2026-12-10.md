# aiao-desktop 代码深度评审报告

- **评审日期**:2026-12-10
- **评审对象**:`aiao-desktop`(位于检出位 `/Users/jimmy/Documents/aiao/rxdb-012-web-desktop-product`,分支 `012-web-desktop-product`,HEAD `10dd5cfda`)
- **评审范围**:apps/web(Angular 桌面,约 16.3 万行)、apps/e2e(Playwright 冒烟,约 3.2 万行)、gateway(US-213 远程编码网关,约 7.7 千行)、apps/tauri(Rust + 验收脚本,约 7.4 千行)、scripts(构建/部署,约 5.6 千行),合计约 21 万行代码
- **评审方法**:23 个代码域各 1 名评审员全量通读(对照仓库根 AGENTS.md 与产品 AGENTS.md 的规范);每条发现经两级对抗验证 —— ① 反驳核验(实际读代码核对行号与引用、追调用链、排除既有决策)② 定级复核(复核严重度与是否值得写入报告);最后完整性 critic 补盲区。全部只读,未运行测试。
- **验证统计**:评审员共报 91 条候选发现,两级验证后 **75 条存活**(无 P0;P1 × 12、P2 × 57、P3 × 6),16 条被否决或降级(见附录)。核验裁决:CONFIRMED × 73、PLAUSIBLE × 2。

## 一、总览

没有发现 P0 级(立即事故/数据丢失/易利用安全漏洞)问题。12 条 P1 集中在:git 运行时(pack 对象读取、MEMFS 残留)、gateway 网关安全边界、RxDB/数据层与浮层组件;57 条 P2 覆盖大量可触发但影响有限的缺陷;6 条 P3 为轻微规范问题。

### 按类别分布

| 类别     | 条数 |
| -------- | ---- |
| 规范违反 | 21   |
| 正确性   | 17   |
| 性能     | 14   |
| 可靠性   | 14   |
| 测试质量 | 6    |
| 可维护性 | 2    |
| 安全     | 1    |

### 按严重度分布

| 严重度 | 条数 |
| ------ | ---- |
| P1     | 12   |
| P2     | 57   |
| P3     | 6    |

### 按域分布

| 域                   | 条数 |
| -------------------- | ---- |
| web-components       | 9    |
| web-apps-media       | 6    |
| web-apps-d           | 5    |
| web-github-app       | 5    |
| web-apps-c           | 4    |
| web-apps-coding      | 4    |
| web-apps-comm        | 4    |
| web-apps-mid         | 4    |
| web-git-services     | 4    |
| web-disk-i18n        | 4    |
| gateway-host         | 3    |
| gateway-overlay      | 3    |
| web-data-vm          | 3    |
| e2e-infra            | 3    |
| scripts-build        | 3    |
| e2e-groups-2         | 2    |
| gateway-coding       | 2    |
| tauri-rust           | 2    |
| web-shared-bootstrap | 2    |
| e2e-groups-1         | 1    |
| web-services-b       | 1    |
| web-services-c       | 1    |

---

## 二、发现清单

每条发现给出:位置(file:line 相对 aiao-desktop 根)、问题描述、代码证据、触发路径与后果、验证结论(check 为反驳核验裁决,grade 为定级复核依据)。

### P1 — 高危(12 条)

#### 1. [P1] 固定配对码允许 8 字符弱码，限速 8 次/分钟可被 LAN 攻击者长期猜解

- **域 / 类别**:gateway-host / 安全
- **位置**:`gateway/pairing.mjs:26`
- **问题**:固定配对码只校验长度 8–64 与字符集（[A-Za-z0-9_-]），不做任何熵/复杂度要求，且失败限速仅为每 60 秒窗口 8 次（约 11,520 次/天）。TLS/LAN 部署下 /pair 端点对同网段完全可达：loopback.mjs 的 allowed() 只比对 Host 头（绑定内网 IP:端口，可扫描得知）与 Origin 头（非浏览器客户端可任意伪造），因此攻击者可以每天 1 万次的速度持续猜解弱码。
- **代码证据**:

```
if (fixedCode !== undefined && (typeof fixedCode !== 'string' || !/^[A-Za-z0-9_-]{8,64}$/u.test(fixedCode)))
    throw new Error('The fixed pairing code must use 8–64 letters, digits, underscores or hyphens');
  ...
      if (fixed && time >= windowEnd) {
        windowEnd = time + 60_000;
        tries = 0;
      }
      if (fixed && tries >= 8) return null;
```

- **触发路径与后果**:操作者按提示设置一个常见 8 字符码（如 'password'、'admin123'）用于远程编码网关（TLS 绑定 192.168.x.x），局域网内攻击者用脚本以伪造的 Origin/Host 头轮询 POST /pair，以 8 次/分钟≈11,520 次/天的速度在几天内命中；exchange 成功后拿到 1 小时 session token，取得写者席位——此后 prompt 直接以操作者的 ANTHROPIC_API_KEY 运行 SDK、可读工作树、开隔离 shell，且 create_file 的确认弹窗由攻击者自己的 socket 回答 allow，等于完整控制网关（网关侧无法区分攻击者与真桌面）。
- **验证**:核验裁决 **CONFIRMED**。固定码是整个 LAN 暴露端点的唯一认证屏障（Host/Origin 仅比对可伪造请求头），系统无强度要求与提示，8 字符弱码在 8 次/分钟、无锁定/告警/退避且码永不过期的条件下可被同网段攻击者长期猜解命中；命中即获唯一写者席位、以操作者 API key 运行并自答权限弹窗，等于完全控制网关，影响严重而非有限。非 P0 因需操作者选弱码 + LAN TLS 部署 + 同网段攻击者，但 LAN TLS 是文档化的正式部署模式、弱码缺口正是系统未设防之处，符合 P1「高危、常见路径可触发的重要安全风险」，故由 P2 上调。

#### 2. [P1] 工作树出现任一空文件时宿主页 overlay 整批失败，watch 静默停摆且永不恢复

- **域 / 类别**:gateway-overlay / 正确性
- **位置**:`gateway/overlay-host-port.mjs:51`
- **问题**:readBytes 对 size 为 0 的行算出 length = Math.min(65536, 0) = 0，向网关请求长度为 0 的区间；网关 capture.content 规定 length < 1 一律返回 null（overlay-capture.mjs:136），通道因此回 'stale_version'（overlay-channel.mjs:23-26）。captureBatch 重试一次后同样的路径再次抛 staleVersion（本文件 101-107 行）；watch 的 catch 把 staleVersion 静默吞掉（142-144 行），call 则报 'Overlay unavailable'。一个空文件（touch 新文件、空 .gitkeep、被清空的配置）就让整个批次的文件字节全部不递送、Live updates 永久静默，且无任何错误提示。对照：桌面侧 apps/web/src/app/apps/coding/overlay-content.ts:18 用 Math.max(1, length) 显式规避了 length 0，宿主页路径漏掉了同样的处理。overlay-host-port.spec.mjs 覆盖了超限（OVERLAY_MAX_BYTES+1）却从未覆盖 size 0，缺口在此。
- **代码证据**:

```
async function readBytes(path, version, size) {
  const chunks = [];
  let offset = 0;
  do {
    const length = Math.min(OVERLAY_CHUNK_BYTES, size - offset);
    const frame = await wire.request({ kind: 'overlay_read', path, version, offset, length });
    if (frame?.kind === 'overlay_error' && frame.error === 'stale_version') throw staleVersion;
```

- **触发路径与后果**:操作者的远端工作树里 touch 一个空文件（或存在空 .gitkeep/空配置文件），打开 Aiao Code 工作台或勾选 Live updates：每个 250ms 轮询 pull → assemble → readBytes(path, version, 0) → 发出 length=0 的 overlay_read → 网关 capture.content 校验 length<1 返回 null → 通道回 stale_version → captureBatch 重试一次仍失败；watch 分支把 staleVersion 当「版本过期稍后重试」吞掉，于是无限循环：文件树永远不出现任何文件（包括其他正常文件的字节）、工作台侧无任何报错，手动刷新只看到 'Overlay unavailable'。只有删掉或提交该空文件才能恢复。
- **验证**:核验裁决 **CONFIRMED**。已独立复验全部关键点：宿主页第 51 行确为 size=0 时算出 length=0 的 overlay_read，网关 content 对 length<1 返回 null 且 sizeOf 对 0 不设防，通道转成 stale_version，watch 静默吞掉后 250ms 无限循环、游标不推进，call 报 'Overlay unavailable'，桌面侧 overlay-content.ts:18 的 Math.max(1, length) 对照与 spec 缺口均属实。触发条件（工作树里新建空文件、清空配置、空文件被改动）属日常常见路径，后果是文件树与 Live updates 整体永久静默失效、无任何报错、只能靠删/提交空文件恢复，影响是功能整体失效而非局部降级，P1 与真实影响匹配，应写入报告。

#### 3. [P1] 闹钟响铃只在 Clock 窗口组件内：窗口关闭后启用闹钟永不响，后台节流/休眠跨过响铃分钟静默漏响且不补

- **域 / 类别**:web-apps-c / 正确性
- **位置**:`apps/web/src/app/apps/clock/clock.ts:153`
- **问题**:闹钟判定与响铃的 effect 挂在 ClockApp 窗口组件里（services/clock.ts 的 setInterval 只更新 now 信号，不做任何判定）。窗口一关，effect 随组件销毁，启用中的闹钟到点无任何通知；桌面标签页在后台被浏览器深度节流（隐藏 >5 分钟逐分钟 tick）或系统休眠跨过响铃分钟时，shouldRing 只认「当前分钟」且无 visibilitychange/唤醒补偿，漏响后不补。全仓 grep 证实 shouldRing/playAlarmTone/ALARMS_KEY 只在 clock.ts 使用，没有全局调度或通知中心兜底。
- **代码证据**:

```
effect(() => {
  const now = this.clock.now();
  for (const alarm of this.alarms()) {
    if (!shouldRing(alarm, now, this.lastRung.get(alarm.id))) continue;
    this.lastRung.set(alarm.id, minuteKey(now));
    untracked(() => this.ring(alarm.label || this.i18n.t('apps.clock.alarm'), this.alarmLabel(alarm)));
  }
});
// services/clock.ts：只每秒 set 一次信号，没有任何响铃逻辑
const timer = setInterval(() => this.nowState.set(new Date()), 1000);
```

- **触发路径与后果**:用户设置 07:30 的启用闹钟后关闭时钟窗口（或窗口最小化后整页切到别的标签页超过 5 分钟、或系统休眠）→ 07:30 无通知、无提示音，静默漏响；重新打开时钟窗口已是 07:31，lastRung 无记录也不补响。作为闹钟应用的核心功能，窗口关闭即失效。
- **验证**:核验裁决 **CONFIRMED**。复核属实且维持 P1：闹钟是时钟应用的核心功能，而「设好闹钟后关窗」是桌面窗口应用最常见的使用路径——关闭即经 window-manager 移除窗口、NgComponentOutlet 卸载组件，effect 随之销毁，启用闹钟到点静默不响且全仓无兜底调度；最小化仍响、休眠跨分钟较窄这两个折扣不足以抵消主路径失效，符合 P1「常见路径可触发的重要缺陷」。

#### 4. [P1] 新草稿打开到期日面板时 focusout 触发保存，面板里选的日期被 editing 守卫静默丢弃（空标题时整行被删）

- **域 / 类别**:web-apps-c / 正确性
- **位置**:`apps/web/src/app/apps/reminders/reminders.ts:167`
- **问题**:点击新草稿行的「到期日」按钮后，popover 以 focus:true 打开（popover-entry.ts:89 会把焦点移入面板），焦点离开行触发 leaveDraft → drafts.save：有标题时同步 patch 为 editing:false 并开始写库，空标题时直接 discard 删掉整行。面板随后选择的日期走 drafts.setDue → change() 只在 row.editing 为 true 时生效，此时 editing 已为 false（或行已被活查询 reconcile 移除），选择被静默忽略——提醒以默认 due 'Today' 落库。这是确定性路径，不是竞态。
- **代码证据**:

```
protected leaveDraft(event: FocusEvent, item: ReminderRow): void {
  if (!item.fresh) return;
  const row = event.currentTarget as HTMLElement;
  if (event.relatedTarget instanceof Node && row.contains(event.relatedTarget)) return;
  void this.drafts.save(item.id);
}
// reminder-drafts.ts：save 同步把行标记为不再编辑
this.patch(id, { editing: false, createdId: id, error: '' });
// 面板回调：fresh 行只走 setDue
submit: (due: string) => {
  if (item.fresh) this.drafts.setDue(item.id, due);
  else void this.writeDue(item.id, due);
}
// reminder-drafts.ts change()：仅编辑中的行接受修改
row.id === id && row.editing ? { ...row, ...fields, error: '' } : row
```

- **触发路径与后果**:点「+」新建提醒 → 输入标题 → 点「到期日」按钮 → 面板打开拿走焦点 → focusout 触发保存（editing 变 false）→ 在面板里选「Tomorrow」→ setDue 被守卫忽略 → 提醒以默认 'Today' 存入库，用户显式选择的日期静默丢失；若还没输标题就点「到期日」，save 里空标题分支 discard 删掉整行，新建的提醒在面板背后凭空消失。
- **验证**:核验裁决 **CONFIRMED**。复核属实且定级准确：新建提醒点「到期日」按钮是主流程，popover 以 focus:true 打开（popover-entry.ts:89 rAF focusInside + 面板默认 trapInitialFocus）必然拿走焦点，触发 leaveDraft → drafts.save，editing 同步变 false 后，面板选择经 change() 的 editing 守卫被静默丢弃，提醒以默认 'Today' 落库（空标题时行被 discard 直接消失）——这是常见路径上用户显式输入的确定性静默丢失。不升 P0（无既有数据损坏，落库值可再改）；也不降 P2（非特定条件触发）。

#### 5. [P1] coding 域约 40 个可点击控件缺显式 tabindex="0"，违反 a11y 铁律，WebKit 下键盘不可达

- **域 / 类别**:web-apps-coding / 规范违反
- **位置**:`apps/web/src/app/apps/coding/coding.html:622`
- **问题**:AGENTS.md 前端约定要求可点击元素显式写 tabindex="0"（WebKit Safari 默认设置下 Tab 只停带显式 tabindex 的元素和输入框，没写 tabindex 的原生按钮会被跳过）。coding 域模板大面积违反：coding.html 48 个按钮只有 12 个标注，coding-settings.html 5 个按钮 0 标注，coding-environment-dialog.html 6 个 0，coding-changes.html 3 个 0，coding-files.html 5 个 0；同仓库其他应用（reminders 8/8、clock 17/18、messages 12/12、textedit 11/12）全面遵守。含审批卡「允许写入/拒绝」（622/631 行）、配对表单连接提交（386 行）、发送/取消回合（804/814 行）、设置页全部按钮等关键控件。
- **代码证据**:

```
<!-- coding.html 审批卡：允许与拒绝按钮均无 tabindex -->
<button type="submit">
  {{
    i18n.t(
      file.operation === 'worktree' ? 'apps.coding.allowEdit'
      : file.operation === 'check' ? 'apps.coding.allowCheck'
      : 'apps.coding.allow'
    )
  }}
</button>
<button (click)="chat.answer({ action: 'deny', reason: reason.value })" type="button">
  {{ i18n.t('apps.coding.decline') }}
</button>
<!-- 统计：coding.html 48 个 <button> 仅 12 个 tabindex="0"；coding-settings.html 5/0；coding-environment-dialog.html 6/0；coding-changes.html 3/0；coding-files.html 5/0 -->
```

- **触发路径与后果**:键盘用户在 macOS Safari（默认「按 Tab 聚焦」关闭）打开编码窗口：Tab 无法到达文件审批卡的「允许/拒绝」按钮（安全决策只能放弃或靠鼠标）、配对表单的提交按钮、发送/取消回合按钮、设置页的连接/断开/退出全部按钮、文件面板与变更面板的操作按钮——与 AGENTS.md 明示要避免的「看得见点不到」完全一致；仅支持鼠标用户在 Chrome 冒烟下无感，冒烟（Chromium 原生按钮默认可 Tab）测不出该缺口。
- **验证**:核验裁决 **CONFIRMED**。规则、行号与统计全部独立复核属实（coding 域 80 按钮 64 缺 tabindex，评审员「约 40」仍低估）：生产环境即 macOS WKWebView，键盘用户连审批卡允许/拒绝安全决策、发送回合、设置页全部按钮都不可达，属 WCAG 2.1.1 Level A 违规、违反仓库明示铁律且已被 D-19 列入生产验收范围，对受影响用户每次使用必触发，P1 与行号 622 均无需修正。

#### 6. [P1] 日历网格全部交互元素 tabindex="-1"，键盘用户完全无法触达

- **域 / 类别**:web-apps-comm / 规范违反
- **位置**:`apps/web/src/app/apps/calendar/calendar.html:177`
- **问题**:月视图格子、事件条、迷你月历、日历勾选行、年视图月份与「N more」全部是 tabindex="-1"，代码里没有任何 roving tabindex、aria-activedescendant 或脚本聚焦管理（calendar.ts 的 key() 只改 picked signal，从不把焦点移到格子上），这些元素上的 (keydown.enter) 处理器从键盘永远无法触发；窗口级 key() 也不处理 Enter，方向键虽移动 picked 标记却没有任何激活路径。这直接违反 ADESK-US-108 与 AGENTS.md「不要再写 tabindex=-1 来绕 lint」「可点击的元素必须能用 Tab 键到」的铁律。此外头部按钮（data-p/data-today/data-view/data-new）没有显式 tabindex="0"，按 AGENTS.md 的 WebKit 规则在 Safari 下会被 Tab 跳过。冒烟 a11y 组（apps/e2e/src/groups/a11y.mjs）只验证窗口级焦点与 aria-hidden，没有任何日历网格键盘路径检查，问题不会被 CI 抓到。
- **代码证据**:

```
[class.today]="cell.today"
            (click)="pick(cell)"
            (dblclick)="createOn($event, cell)"
            (keydown.enter)="pick(cell)"
            tabindex="-1"
          >
            <span class="d">{{ cell.d }}</span>
            @for (chip of cell.chips; track chip.id) {
              <div
                class="cal-ev"
                ...
                (click)="chipClick($event, cell, chip.id)"
                (dblclick)="edit(chip.id)"
                (keydown.enter)="edit(chip.id)"
                (pointerdown)="dragStart($event, chip.id)"
                tabindex="-1"
              ></div>
```

- **触发路径与后果**:键盘用户打开日历：Tab 永远停不到月视图格子、事件条、迷你月历（role=button 的 i 元素）、日历勾选行或年视图月份上；所有 (keydown.enter) 是死代码。月视图方向键虽然移动 picked 视觉标记，但 Enter 没有任何处理——键盘用户既打不开现有事件、也建不了事件、也切换不了日历可见性；Safari/WebKit 下连头部翻页/新建按钮也被跳过。整个日历网格与工具栏对纯键盘用户基本不可操作，回退到 AGENTS.md 明令禁止的「看得见点不到」老样子。
- **验证**:核验裁决 **CONFIRMED**。独立复核全部属实：calendar.html 共 8 处 tabindex="-1"（177 行月视图格逐行核实）均绑定 (keydown.enter) 却无任何 roving tabindex/aria-activedescendant/脚本聚焦，calendar.ts 的 key()（328 行起）只有方向键与 Delete、无 Enter/Space 激活路径；头部按钮缺显式 tabindex="0"（同文件 132 行 more-tools 却写了），与 AGENTS.md「可聚焦」「不要再写 tabindex=-1 绕 lint」铁律逐字冲突。产品真实运行在 WebKit，键盘用户打开日历即整面不可操作（建不了也开不了事件），属常见路径的整功能可访问性失效且 CI 盲区，但无数据损坏或安全事故，维持 P1。

#### 7. [P1] Safari 标签条/侧栏/收藏栏全部硬编码 tabindex="-1"，键盘用户无法切换标签或打开收藏（违反 a11y 铁律）

- **域 / 类别**:web-apps-mid / 规范违反
- **位置**:`apps/web/src/app/apps/safari/safari.html:213`
- **问题**:标签条 .sf-tab（含关闭钮）、侧栏 .si 行与收藏栏 <a> 全部写死 tabindex="-1" 并只绑 (keydown.enter)，整组没有任何 tabindex="0" 停靠点，也不是 roving tabindex（roving 要求整组恰好一个 0）。AGENTS.md 明确规定：可点击元素必须 Tab 可达、显式 tabindex="0"，"-1" 只有三种正当用途（脚本聚焦容器 / roving 非停靠项 / aria-activedescendant 管理的菜单项），这里三种都不符合。菜单栏也没有切标签的入口，键盘用户只能靠鼠标。
- **代码证据**:

```
@for (item of tabs(); track item; let i = $index) {
          <div
            class="sf-tab"
            [attr.data-i]="i"
            [attr.data-pinned]="item.pinned ? '' : null"
            [class.on]="i === current()"
            [style.flex]="item.pinned ? '0 0 auto' : null"
            [style.justify-content]="item.pinned ? 'center' : null"
            [style.padding]="item.pinned ? '0' : null"
            [style.width]="item.pinned ? '27px' : null"
            (appContextMenu)="tabMenu($event, i)"
            (click)="selectTab(i)"
            (keydown.enter)="selectTab(i)"
            tabindex="-1"
          >
```

- **触发路径与后果**:仅键盘用户打开 Safari，Tab 永远到不了标签条（所有 .sf-tab 均为 tabindex="-1"，无 0 停靠点），侧栏收藏（.si，line 325）与收藏栏链接（line 241）同样不可达。菜单栏的 Shell 分区只有「新建/关闭/重开标签」，没有切换到指定标签的入口；唯一绕行是「显示标签页概览」弹层里的原生按钮（Chrome 下可 Tab，按项目规则 WebKit 下也被跳过）。同样违反规范的还有 SafariOverview 按钮缺显式 tabindex="0"。e2e a11y 组只检查了地址栏聚焦与 iframe 名称，未覆盖标签条键盘路径，所以假绿。
- **验证**:核验裁决 **CONFIRMED**。严重度与影响匹配：仅键盘用户在多标签时切换标签、打开阅读列表/侧栏收藏为常见路径，Tab 完全到不了这些主导航控件且无任何替代入口（菜单无切标签项、无 Ctrl+Tab、焦点从不落标签条），直接违反 aiao-desktop/AGENTS.md 52-53 行「可点击必须 Tab 可达、禁写 -1 绕 lint」的铁律，e2e a11y 未覆盖该路径属假绿。非数据丢失/安全问题故非 P0，但整类用户核心功能完全受阻故高于 P2。

#### 8. [P1] 系统设置侧栏分区行 tabindex="-1" 且无角色，键盘用户完全无法切换设置分区（违反 a11y 铁律）

- **域 / 类别**:web-apps-mid / 规范违反
- **位置**:`apps/web/src/app/apps/settings/settings.html:53`
- **问题**:设置侧栏的账户行（role="button"）与全部分区行都写死 tabindex="-1" 并只绑 (keydown.enter)，侧栏里唯一可 Tab 的是搜索框。没有任何键盘路径能选中分区：没有菜单入口、没有 roving tabindex。与 AGENTS.md「可聚焦」铁律直接冲突（"-1" 不是为绕 lint 用的，且 roving 组必须恰有一个 0）。同一模式还出现在 appearance-pane 的深浅色/强调色/高亮色色块（tabindex="-1"）与 wifi-pane 的网络列表行上。
- **代码证据**:

```
@for (item of group; track item.id) {
            <div
              class="st-row"
              [attr.data-sec]="item.id"
              [class.on]="section().id === item.id"
              (click)="select(item.id)"
              (keydown.enter)="select(item.id)"
              tabindex="-1"
            >
              <span class="bg" [style.background]="item.bg"><svg [appIcon]="item.icon"></svg></span>
              <span>{{ i18n.t(item.name) }}</span>
            </div>
          }
```

- **触发路径与后果**:仅键盘用户打开系统设置：搜索框可以 Tab 聚焦并输入，但侧栏全部分区行（含 role="button" 的账户行）都是 tabindex="-1"，Tab 键永远到不了，也没有菜单或其他入口切换分区。用户能打开设置窗口却只能停留在默认的「外观」分区，任何分区都无法进入（settings-workflow.mjs 冒烟全部用鼠标 click，无键盘路径断言，掩盖了问题）。
- **验证**:核验裁决 **CONFIRMED**。事实复核全部成立：settings.html 第 27 行账户行（role="button"）与第 53 行分区行均 tabindex="-1" 且只绑 (keydown.enter)；settings.ts 无 roving/全局键盘处理，搜索框只过滤列表、过滤后的行仍不可聚焦；standard('settings') 菜单仅文件/编辑/显示/窗口/帮助，无分区切换项；appearance-pane（67/87/114/133）与 wifi-pane（46）同模式，而同目录其他 pane 均用 tabindex="0"，说明违反的是代码库自身规范。键盘用户打开系统设置后 Tab 只能到搜索框与窗口按钮，无法切换任何分区，属常见路径上的确定性、完全失效（非特定条件触发），且直接违反 AGENTS.md「可聚焦」铁律（-1 三种正当用途均不适用）与 D-19/D-20 键盘验收条件，定级 P1 恰当。冒烟全鼠标 click 掩盖此问题，值得写入报告。

#### 9. [P1] 启动台键盘路径下聚焦元素被移除后焦点落 body,FocusTrap 收不到 Tab,焦点漏出模态浮层

- **域 / 类别**:web-components / 规范违反
- **位置**:`apps/web/src/app/components/overlays/launchpad.ts:112`
- **问题**:焦点陷阱(shared/focus-trap.ts)只在 keydown 从浮层宿主冒泡经过时拦截 Tab;当键盘激活的元素随条件渲染被移除(文件夹视图按 Enter/Space 点「返回」、卸载确认对话框按 Esc/确认),焦点掉到 body,后续 Tab 的事件目标是 body,不经过浮层宿主,陷阱完全不参与,焦点走到浮层下面的桌面(菜单栏等),模态 dialog 之外的键盘焦点漏出,违反产品 AGENTS.md「Tab 不漏到下面的桌面」铁律。
- **代码证据**:

```
@if (folderId(); as name) {
  <div class="fbar" data-lfolder>
    <button
      class="back"
      [attr.aria-label]="i18n.t('shell.overlay.backToAllApplications')"
      (click)="openFolder(null)"
      (keydown.enter)="openFolder(null)"
      (keydown.space)="backByKey($event)"
      data-lback
      tabindex="0"
      type="button"
    >
```

- **触发路径与后果**:键盘用户打开启动台→Tab 到某文件夹瓦片按 Enter 进入→Tab 到「返回」按钮按 Enter:openFolder(null) 让 @if 移除 fbar,被聚焦的按钮随即从 DOM 消失,焦点落到 body。此时按 Tab,keydown 目标是 body(浮层宿主不是其祖先),FocusTrap 与组件自身的 keydown 都收不到,浏览器从文档头开始顺序导航,焦点落到启动台后面的菜单栏/桌面元素;用户被锁在模态浮层之外,启动台本身无法再用键盘到达。卸载确认对话框同理:askDelete 把焦点给取消按钮,delKey 的 Esc/确认使 deletePending 置 null、按钮被移除,同样漏出。e2e 的 a11y 组只测了搜索框路径的 launchpadTabStaysInside,未覆盖这两条路径。
- **验证**:核验裁决 **CONFIRMED**。维持 P1：触发路径是键盘用户浏览启动台文件夹的第一步（对文件夹瓦片按 Enter 即丢焦点）及卸载确认的 Esc/确认，属常见键盘路径；焦点落 body 后陷阱收不到 Tab，焦点漏到被浮层遮挡的菜单栏等桌面控件、可能无感知激活隐藏控件，直接违反 AGENTS.md 第 56 行铁律且 a11y e2e 未覆盖。无数据丢失/安全问题、document 级 Esc 可关浮层自救（原「用户被锁」措辞夸大但不改变缺陷实质），故不到 P0；按项目铁律与 ADESK-US-108 无障碍标准仍属重要缺陷。行号 112 锚点准确。

#### 10. [P1] 终端 git 命令在限额检查前全量读取工作树（含 .git/node_modules），大仓库下分钟级卡顿、内存尖峰后命令才失败

- **域 / 类别**:web-data-vm / 性能
- **位置**:`apps/web/src/app/vm/terminal-git.ts:30`
- **问题**:collectVmTree 无差别递归读取 root 下每个文件的全部字节（`new Uint8Array(await fs.read(absolute))` 逐文件入内存、每次主线程↔Vivari worker 往返），且没有任何 ignore（与 DiskVmSync 忽略 node_modules 的口径不一致，`.git` 对象库也会被读）；GIT_WORKBENCH_LIMITS（2000 文件 / 20MB）的 assertGitFileLimits 在全部读取完之后才执行。终端里 `git init` 建立的仓库（.git 是目录）上执行 status/diff/log/branch/checkout/commit 都会走 GitWorkbenchRuntime 分支触发该收集。
- **代码证据**:

```
async function collectVmTree(fs: VmFs, root: string): Promise<GitTerminalTree> {
  const files: GitFile[] = [];
  const directories: string[] = [];
  const pending = [{ absolute: root, relative: '' }];
  while (pending.length) {
    const current = pending.pop() as { absolute: string; relative: string };
    for (const entry of await fs.list(current.absolute)) {
      const relative = current.relative ? `${current.relative}/${entry.name}` : entry.name;
      const absolute = childPath(current.absolute, entry.name);
      if (entry.kind === 'directory') {
        directories.push(relative);
        pending.push({ absolute, relative });
      } else if (entry.kind === 'file') {
        files.push({ path: relative, bytes: new Uint8Array(await fs.read(absolute)) });
      }
    }
  }
  assertGitFileLimits(files);
```

- **触发路径与后果**:用户在终端里 `npm install`（node_modules 进入 VM 树；DiskVmSync 只在 attach 挂载时忽略它，VM 内新建的不忽略）或 `git init` 后仓库里 .git 对象库有几十 MB，随后执行 `git status`/`git log`：collectVmTree 把整棵树（含 node_modules 数千到数万个文件、.git 全部对象）逐文件读入主线程内存——数万次 worker 往返、数百 MB 字节同时驻留——标签页冻结数分钟甚至 OOM，最后才抛 resource_limit（`Project file count exceeds limit`）。限额本应在收集过程中逐步执行，而不是读完再查；测试（virtual-machine.spec.ts）只用内存 FakeVm 小树，未覆盖大树的收集行为。
- **验证**:核验裁决 **CONFIRMED**。触发路径常见且成立：D-05 明确终端在页面里跑 Node/npm，npm install 后 node_modules 留在 VM 树中，此后对 git init 仓库的任何 status/log/commit 都先走 collectVmTree 无差别逐文件全量读取（含 .git 对象库，无 ignore，与 DiskVmSync 口径不一致），2000 文件/20MB 限额在全部读取后才检查（terminal-git.ts:43/47），数万次 worker 往返加数百 MB 字节同时驻留造成分钟级卡顿与内存尖峰，最终才以 resource_limit 报错，使终端 git 对真实工程不可用。无数据丢失且最终正常报错，不构成 P0；常见路径 + 显著资源与可用性影响，P1 定级恰当，值得写入报告。

#### 11. [P1] deleteProject 不清除 wasm MEMFS 工作树，同一路径重建项目会复活已删除的文件

- **域 / 类别**:web-git-services / 正确性
- **位置**:`apps/web/src/app/services/git/git-runtime.ts:261`
- **问题**:deleteProject 只递归删除 OPFS 目录，从不调用 clearMemory；而 initialize 的成功路径也不清 MEMFS（只有 loadContext/restoreArchive 会清）。在 MEMFS 已装载该项目树后删除并同 id 重建，旧仓库的全部文件与 .git 仍驻留内存：git init 在残留 .git 上重初始化，snapshotContext 的 collect 从 MEMFS 读到已删文件，混入新项目快照；后续任意 mutate 经 restoreArchive→opfsWriteFile 会把残留文件逐字节写回 OPFS，被删除的数据复活并可被推送到新远端。
- **代码证据**:

```
async deleteProject(projectId: string): Promise<void> {
    assertProjectId(projectId);
    await navigator.locks.request(`aiao-browser-workbench:${projectId}`, async () => {
      const root = await navigator.storage.getDirectory();
      let parent: FileSystemDirectoryHandle = root;
      try {
        for (const part of GIT_WORKBENCH_ROOT.split('/')) parent = await parent.getDirectoryHandle(part);
      } catch (cause) {
        if (cause instanceof DOMException && cause.name === 'NotFoundError') return;
        throw cause;
      }
      try {
        await parent.removeEntry(projectId, { recursive: true });
      } catch (cause) {
        if (!(cause instanceof DOMException && cause.name === 'NotFoundError')) throw cause;
      }
    });
  }
```

- **触发路径与后果**:用户在 GitHub 应用里移除某仓库（github.ts removeRepository → backend.deleteProject，OPFS 已删但 MEMFS 原样保留，vendored glue 的 OPFS.loadTree 只合并不清空），随后在同一文件夹路径重建仓库（createDirectory/importDirectory，projectId 由路径派生故相同，initialize 成功路径不 clearMemory）→ 旧仓库文件出现在新仓库的 snapshot 与编辑器里；任何后续保存（mutate→restoreArchive→opfsWriteFile）把它们持久化回 OPFS，已删除内容复活并可能随 push 上传到新仓库。
- **验证**:核验裁决 **CONFIRMED**。定级与影响匹配：同一会话内「移除仓库→同路径重建」是确定性可触发的自然操作序列（projectId 由路径派生，initialize 成功路径不 clearMemory），后果是已删文件复活进新项目快照、随后续 mutate 写回 OPFS，且残留 refs/heads/main 可使 push 把旧 commit 内容上传到新远端，属数据完整性与潜在内容外泄的高危缺陷；无 P0 的即时性与易利用性，但后果非「有限」，同会话边界与 P1 相符。

#### 12. [P1] 打包对象回退 cat-file 时 kind 恒为 'blob'，树对象读取失败使 push/pull/restore/readDiff/unstage 全部损坏

- **域 / 类别**:web-git-services / 正确性
- **位置**:`apps/web/src/app/services/git/git-runtime.ts:1358`
- **问题**:readObject 在 loose 对象缺失时回退 cat-file -p，但返回的 kind 被硬编码为 'blob'（注释自己承认「类型不可知」）；collectObjectTree 对树对象做 kind !== 'tree' 强校验。只要对象库被打包（终端 git gc/repack 经 workspace-git 默认分支透传给 localCommand；或导入含 pack 的小仓库），committed()（push/pull 的前置，见 github-workspace.push/mergePull）、commitChanges()、restore()、readDiff('staged')、unstage()（经 readCommitFiles/readIndexFiles 展开树）全部抛 git_failed「Object … is not a tree」，且无任何恢复路径。测试夹具恒写 loose 对象，该回退路径的 kind 语义完全未被覆盖。
- **代码证据**:

```
const tree = await this.readObject(context, treeOid);
    if (tree.kind !== 'tree') throw new GitWorkbenchError('git_failed', `Object ${treeOid} is not a tree`);
    for (const entry of parseGitTree(tree.bytes)) {
      const path = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.kind === 'tree') await this.collectObjectTree(context, entry.oid, path, files);
      else files.push({ path, bytes: (await this.readObject(context, entry.oid)).bytes });
    }
  }

  private async readObject(context: ProjectContext, oid: string): Promise<GitObject> {
    try {
      return await readLooseObject(this.fs, context.root, oid);
    } catch (error) {
      if (!(error instanceof GitWorkbenchError)) throw error;
      return { kind: 'blob', bytes: await this.runBytes(['cat-file', '-p', oid]) };
    }
  }
```

- **触发路径与后果**:用户在终端对仓库执行 git gc / git repack（workspace-git.ts 默认分支把未识别命令透传给 localCommand），对象被打包进 .git/objects/pack；此后任何展开提交树的调用（push 的 git.committed、pull 的 mergePull、历史页 commitChanges、restore、readDiff staged、unstage）读取树对象时 loose 直读失败，回退 cat-file 得到 kind='blob'，collectObjectTree 的 kind 校验抛「Object … is not a tree」——GitHub 同步与恢复功能整体不可用，用户无法自行修复（无 unpack 路径）。
- **验证**:核验裁决 **CONFIRMED**。原发现的「终端 gc/repack」触发腿不成立（vendored wasm 无 gc/repack，localCommand 非零退出不落盘），但「打开/导入真实仓库」腿成立且是该产品一等公民流程：真实 git clone 的仓库必然带 pack，openDirectory→archiveOfDirectory→importArchive 原样保留 .git/objects/pack/*，导入后所有展开树对象的操作（push/pull/restore/commitChanges/unstage/readDiff staged）全部抛「Object … is not a tree」，且无 unpack-objects 恢复路径。对 git GUI 产品属于常见路径下的同步与恢复功能全面瘫痪，P1 恰当（对象数据未损坏，不到 P0）。

### P2 — 一般缺陷(57 条)

#### 13. [P2] github-app 组无条件用 CDP 拖放，未声明 engines 限制也未登记引擎限制，Firefox/WebKit 冒烟必红

- **域 / 类别**:e2e-groups-1 / 规范违反
- **位置**:`apps/e2e/src/groups/github-app.mjs:384`
- **问题**:droppedRepository 用 Chromium 专有的 `newCDPSession` + `Input.dispatchDragEvent`，组内无任何 engine 守卫或降级（对比 multi-tab 的 hideTab 与 narrow-screen 的 touchDrag 都显式处理非 Chromium）；groups/index.mjs 里 githubApp 登记为 `{ ...githubApp, weight: 80, exclusive: true }` 没有 `engines: ['chromium']`（对比 content-actions、aiao-code-files、mobile-context-menus、native-startup-recovery、tv-streams、pwa、language 都声明了）；baseline/limitations-firefox.json 与 limitations-webkit.json 的 limitations 均为空数组。selectGroups 会把 github-app 选进 e2e-firefox / e2e-webkit 运行，跑到 droppedRepository 时 newCDPSession 直接抛错 → 整组异常 → judgeRun 按未登记失败上报。AGENTS.md 约定「确实不能通过的项登记在 baseline/limitations-<引擎>.json」，两条合规通道（声明 engines 或登记 kind:'group' 限制）都没走。
- **代码证据**:

```
async function droppedRepository(session, view) {
  ...
  const client = await session.page.context().newCDPSession(session.page);
  try {
    ...
    for (const type of ['dragEnter', 'dragOver', 'drop'])
      await client.send('Input.dispatchDragEvent', { ...event, type });
```

- **触发路径与后果**:运行 `pnpm nx run aiao-desktop-e2e:e2e-firefox`（或 e2e-webkit，AGENTS 声明的可选诊断入口）：selectGroups 不按引擎过滤 github-app → 组执行到 droppedRepository（第 1104 行调用）→ `newCDPSession` 在 Firefox/WebKit 上抛「CDP 只支持 Chromium」→ 整组崩溃，judgeRun 因 limitations 为空报「[github-app] 检查组异常：…」未登记失败。该可选诊断运行永远红，且 github-app 在非 Chromium 上的真实回归与这条固定噪声无法区分，诊断价值被破坏。
- **验证**:核验裁决 **CONFIRMED**。严重度与真实影响匹配：e2e-firefox/e2e-webkit 按 D-19 与 AGENTS.md:75 属可选诊断、不进 CI、不是支持承诺，够不上 P1「常见路径」；但 github-app 无 engines 声明被 selectGroups 无条件选入，droppedRepository 在 384 行 newCDPSession 于非 Chromium 必抛（全组无守卫、调用点 1104 无条件），且 firefox/webkit 两条 limitations 合规通道均未登记，使该诊断运行确定性永远红、无法区分真实回归，属「特定条件触发、影响有限」的一般缺陷，P2 恰当；修复仅需声明 engines 或登记 kind:'group' 限制，值得写进报告。发现的表述瑕疵（pwa 同样未声明 engines、webkit limitations 非空数组）已由第一轮核验确认，不影响定级与结论。

#### 14. [P2] index.spec.mjs 没有「groups/ 目录 ↔ index.mjs 注册」的完整性检查，漏注册的组永远不会跑且所有门禁仍绿

- **域 / 类别**:e2e-groups-2 / 测试质量
- **位置**:`apps/e2e/src/groups/index.spec.mjs:30`
- **问题**:新增一个组文件却忘记在 index.mjs 的 GROUPS 里登记时，没有任何测试或脚本能发现：index.spec.mjs 的全部断言都基于「已声明（GROUPS）的键」与 baseline JSON 对照，全仓没有任何 readdir(groups/) 与导入清单的核对；更糟的是 baseline/regenerate.mjs 用实际冒烟输出来重建 smoke-keys-current.json，漏注册组的键会被静默抹掉，spec 依旧通过。当前 85 个组文件恰好全部登记（已用目录 diff 证实），缺陷是没有任何机制防止将来漏登记。
- **代码证据**:

```
test('默认检查组产出拆分前单体冒烟的全部检查项（ADESK-US-008 AC#1）', () => {
  const declared = new Set(defaults.flatMap(group => group.keys));
  assert.deepEqual(
    baseline.filter(key => !declared.has(key)),
    []
  );
});
…
// src/baseline/regenerate.mjs
const output = execFileSync(process.execPath, [fileURLToPath(smokeUrl), ...parallel], { encoding: 'utf8' });
const checks = JSON.parse(output.trim());
const keys = flattenKeys(checks).sort();
writeFileSync(new URL('./smoke-keys-current.json', import.meta.url), `${JSON.stringify({ keys }, null, 2)}\n`);
```

- **触发路径与后果**:开发者新增 groups/new-feature.mjs（导出 { name, keys, run }）但忘记在 groups/index.mjs 加 import 和 GROUPS 条目（index.mjs 头部注释把「登记在这里」定为手工步骤，无任何强制）。node --test 全绿（它的键不在 baseline 也不在 current，两个对照都不涉及它）；CI 冒烟全绿（组没跑所以也没失败）；之后任何人跑 baseline/regenerate.mjs 时，该组的键因为从未出现在实际输出里而被从 smoke-keys-current.json 中删除，index.spec.mjs 第 6 个测试仍通过——新功能的冒烟覆盖从此永久静默丢失，且没有任何红灯。
- **验证**:核验裁决 **CONFIRMED**。复核属实：index.spec.mjs 全部 6 个断言只对照已声明的 GROUPS 与 baseline JSON，全仓无 readdir(groups/)↔GROUPS 互查，test/e2e 两个 CI 目标均只走 GROUPS；当前 87 个 .mjs = 85 组 + index.mjs/index.spec.mjs，85 import 与 85 GROUPS 条目全部登记，无现行故障。触发条件特定（开发者漏登记或合并冲突丢条目）、影响限于冒烟覆盖静默丢失且无红灯，恰合 P2「特定条件触发、影响有限」；但门禁完整性缺口属实、修复成本低（一个 readdir 对照测试），且仓库已有同类互查先例（ADESK-US-008 AC#8），值得写入报告。细微不精确（未登记键是「从未加入」而非「被删除」）不影响核心后果与定级。

#### 15. [P2] verify-aiao-code：浏览器/上下文创建失败发生在 try 之前，线上验收失败时不落任何报告与截图

- **域 / 类别**:e2e-infra / 可靠性
- **位置**:`apps/e2e/src/verify-aiao-code.mjs:103`
- **问题**:chromium.launch、browser.version、newContext、newPage 都在 try 块（第 136 行）之前执行。这些基础设施步骤一旦失败（Playwright 浏览器缓存损坏、缺系统依赖、磁盘满、端口异常），脚本裸抛栈，既不走 catch 里「写 report.error + /tmp 失败截图」的路径，也不写 --output JSON 报告；已构建的 report 对象（含 source.sha、目标等）全部丢失。ADESK-US-203 线上验收的价值在报告证据，这种失败模式下台账拿不到任何可归档产物，且与 try 内失败（有报告+截图）的处理不对称。
- **代码证据**:

```
const desktop =
  desktopUrl ? { origin: new URL(desktopUrl).origin, close: () => undefined } : await startDesktopServer();
const browser = await chromium.launch({ headless: !process.argv.includes('--headed') });
report.environment.browser = browser.version();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  serviceWorkers: vscodeDist ? 'block' : 'allow'
});
if (vscodeDist) await context.route(`${VSCODE}/**`, serveLocalVscode);
const page = await context.newPage();
...
try {
  const entry = await page.goto(`${desktop.origin}/?boot=0`);
```

- **触发路径与后果**:操作者在本机跑线上验收 `node src/verify-aiao-code.mjs --output=/tmp/accept.json`，本机 Playwright 浏览器缓存被清空或系统依赖缺失时，chromium.launch 在第 103 行抛错——脚本在 try（136 行）之前终止：/tmp/accept.json 不写、/tmp 失败截图不写、desktop 服务器对象不关闭。验收失败后无任何证据可归档，只能凭终端栈复述；而页面级失败（如 Aiao Code 未就绪）都会写全量报告和截图，两种失败路径的取证能力不一致。
- **验证**:核验裁决 **CONFIRMED**。独立复核属实：chromium.launch(103)/version(104)/newContext(105)/newPage(110) 及 startDesktopServer(101)、report 里的 git execFileSync(81-82) 均在 try(136) 之前，catch/finally(246-252) 只挂该 try，--output 的 writeFileSync 在 256 行其后，且两文件无 process 级兜底、nx target 为裸跑。触发条件（Playwright 浏览器缺失/缓存损坏/缺系统依赖/磁盘满/端口冲突）在验收机上并不罕见，但失败本身显式可见、不影响产品与用户，仅损失验收证据产物，与 try 内失败的取证能力不对称——符合 P2「特定条件触发、影响有限」，修复成本极低，值得上报。

#### 16. [P2] verify-aiao-code：--vscode-dist 路由对畸形百分号编码未保护，decodeURIComponent 抛 URIError 使整轮验收以「路由错误」中断

- **域 / 类别**:e2e-infra / 正确性
- **位置**:`apps/e2e/src/verify-aiao-code.mjs:57`
- **问题**:serveLocalVscode 是 Playwright 路由处理器，其中 `decodeURIComponent(new URL(request.url()).pathname)` 未做保护：路径含非法百分号编码（如 `/%zz`）时 new URL 不抛、decodeURIComponent 抛 URIError。路由处理器异常会让该请求以 Playwright 内部「路由错误」失败（而不是本设计的 404 回退），进而被 recordConsoleError 记入 appConsoleErrors 判整轮验收失败，且错误栈指向 e2e 脚本自身而非应用，诊断被误导。工作台内会加载用户项目资源（终端里任意 import 路径、预览 iframe），畸形地址并非不可达。
- **代码证据**:

```
function serveLocalVscode(route) {
  const request = route.request();
  const pathname = decodeURIComponent(new URL(request.url()).pathname);
  const candidate = normalize(join(vscodeDist, pathname.endsWith('/') ? `${pathname}index.html` : pathname));
  const found = candidate.startsWith(`${vscodeDist}/`) && existsSync(candidate) && statSync(candidate).isFile();
  if (!found && request.resourceType() !== 'document') return route.fulfill({ status: 404 });
  const file = found ? candidate : join(vscodeDist, 'index.html');
```

- **触发路径与后果**:操作者用 `--vscode-dist` 对未发布的 Aiao Code 做发布前验收，工作台里打开的用户项目引用了含非法编码的资源（如 `import './%zz.js'`，经预览 iframe 向 vscode.aiao.io 发起请求）。decodeURIComponent 在第 57 行抛 URIError，Playwright 把该请求记为路由处理器异常：本应按 404 回退的单个资源问题升级成整轮验收中断，报告 error/应用控制台错误指向 e2e 路由栈而非应用代码，操作者误判为验收脚本故障并浪费时间排查；对照同域 artifact-server 对畸形地址有专门的 400 分支与单测，此处缺失同等的防护。
- **验证**:核验裁决 **CONFIRMED**。P2 定级与真实影响匹配：触发需被测应用自身发出非法百分号编码请求（默认 vanilla 流程不会产生），属特定条件、非常见路径，够不上 P1；但一旦触发即经 Playwright 路由处理链（_handleImpl rethrow → _onRoute 无 catch → 事件发射器 _handleListenerError 抛错）成为未处理 rejection，Node 默认 throw 模式直接崩溃整个验收进程、JSON 报告来不及写、栈指向 e2e 脚本自身，把应用缺陷误诊为验收工具故障，正打在 --vscode-dist 发布前门禁的意义上；且同域 artifact-server 对同类输入（注释引 /%zz）已有专门 400 分支与单测，修复仅一行 try/catch，属值得报告的 P2 工具健壮性缺陷而非可忽略项。

#### 17. [P2] run() 的 rejection 全链路无人处理：delivery 落盘失败会以 unhandledRejection 杀死整个网关进程

- **域 / 类别**:gateway-coding / 可靠性
- **位置**:`gateway/turn-channel.mjs:117`
- **问题**:prompt() 里 `running = run(active, text)` 没有接 catch；cancel() 原样返回该 promise，而 chat-socket 的 `void cancel(false)`（正常关闭路径）与 close 监听器里的 `await cancel(...)` 都不消费 rejection。run() 的 finally 中 `delivery?.close()` 会透传 flush 的 SQLite 错误（DatabaseSync 默认 busy timeout 为 0，SQLITE_BUSY 立即抛出；磁盘满、权限同理）。仓库内没有任何 process.on('unhandledRejection') 兜底，Node 默认 throw，进程直接崩溃。
- **代码证据**:

```
turn-channel.mjs:
82    } finally {
83      delivery?.close();
84      if (turn.rules.size) fileRules.set(turn.sessionId, turn.rules);
85    }
117    running = run(active, text);
delivery-journal.mjs:
126      close: () => {
127        try {
128          flush();
129        } finally {
130          db.close();
131        }
132      }
chat-socket.mjs:
122    void cancel(false);
```

- **触发路径与后果**:操作者在同一 cwd 二次启动网关（重启窗口两个进程并存）或用外部 sqlite 工具短暂占用 .aiao-delivery.sqlite 写锁时，某回合 flush/close 抛出 SQLITE_BUSY → run() reject 且无人捕获 → unhandledRejection 直接杀死网关进程，所有已配对桌面连接（含 overlay 宿主与 shell PTY）一起掉线，操作者收不到任何失败帧；该回合只能靠重启后的 interruptedTurns 恢复。
- **验证**:核验裁决 **CONFIRMED**。维持 P2：单进程 WAL 下写入几乎不会碰到 SQLITE_BUSY，触发需「同 cwd 双网关/外部工具写锁争用或磁盘满」与「失败批次在 finally-close 重试 flush」同时成立，属特定条件而非常见路径（不到 P1）；但一旦触发即 unhandledRejection 杀死整个网关进程、操作者收不到失败帧、全部配对掉线，且 close 监听器里的 await cancel 还会令 attachChat 关闭悬挂，影响远超 P3 降级；无数据损坏与安全风险（WAL+ROLLBACK 保护、interruptedTurns 可恢复），排除 P0。修复成本低（running/cancel 接 catch 或给 DatabaseSync 设 busy timeout），值得写入报告。

#### 18. [P2] 逐帧 flush 使 DELIVERY_FLUSH_MS 批处理成为死代码：长文本回合每 token 一次主线程 SQLite 事务

- **域 / 类别**:gateway-coding / 性能
- **位置**:`gateway/turn-channel.mjs:73`
- **问题**:delivery-journal.mjs 的注释声明 200ms 批处理是为了避免「逐帧 autocommit 让思考洪流在网关主线程上串行 fsync」，但唯一调用方 turn-channel 在每次 text/thinking 事件后立即 delivery.flush()——text 事件按 SDK text_delta 逐 token 到达，timer 永远没有机会带着非空 pending 触发，批处理路径是死代码。每次 flush 就是一次 BEGIN/INSERT/COMMIT；WAL 模式 synchronous 保持默认 FULL，每次 COMMIT 都在网关主线程上同步 fsync。
- **代码证据**:

```
turn-channel.mjs:
71        if (event.kind === 'text') delivery.append(event.text);
72        if (event.kind === 'thinking') delivery.appendThinking(event.text, event.start);
73        if (event.kind === 'text' || event.kind === 'thinking') delivery.flush();
delivery-journal.mjs:
7  /** 增量先合并进内存批次，按时窗整体提交：逐帧 autocommit 会让思考洪流在网关主线程上串行 fsync。 */
57    const queue = (text, thinking) => {
58      pending.push([turn.id, text, thinking]);
59      if (!timer) {
60        timer = setTimeout(flush, DELIVERY_FLUSH_MS);
61        timer.unref?.();
62      }
63    };
```

- **触发路径与后果**:模型输出数千 token 的长回复时，网关主线程被数百至数千次同步 fsync 串行阻塞，回合自身的流式发送被拖慢，同进程内其他已配对连接的帧（overlay 宿主流、shell PTY 输出、第二个桌面连接）也随之卡顿；模块自身声明的批处理设计从未生效。
- **验证**:核验裁决 **CONFIRMED**。复核属实且档位恰当：turn-channel.mjs:73 每次 text/thinking 事件 append 后立即 flush，append 与 flush 之间无 await，200ms 定时器在生产路径上永远无法带着非空 pending 触发，批处理确为死代码；text-turn.mjs 逐 text_delta 产出一个 text 事件，长回复即每 token 一次 BEGIN/INSERT/COMMIT，WAL 默认 synchronous=FULL 下每次 COMMIT 在网关主线程同步 fsync（flush 先于 send(frame)，回合自身流式也被拖慢，同进程 shell/overlay/其他连接共享事件循环一并卡顿）。但后果是随回复长度与磁盘延迟放大的性能劣化，非正确性/数据/安全问题，健康 SSD 上短回复几乎无感，不构成 P1；与模块注释声明的设计意图相悖、修复只需删去逐事件 flush 依赖定时器（tool/finish/complete/close 处已有 flush），属明确可操作的 P2，值得写入报告。

#### 19. [P2] shell 追赶窗口只在 1006 异常断开时启用，浏览器刷新（1001）立即销毁 shell 容器

- **域 / 类别**:gateway-host / 可靠性
- **位置**:`gateway/chat-socket.mjs:202`
- **问题**:connect 的 close 处理用 `cancel(code === 1006)` 决定是否进入意外断线恢复；shell-channel 的 disconnect 仅在 unexpected=true 时保留 state 并启动 30 秒恢复窗口，否则直接 cancel 并销毁 Docker 容器。浏览器页面刷新/导航时 WebSocket 正常关闭码为 1001（going away），这是实际使用中最常见的断线方式，却走「干净关闭」路径：容器立刻删除、输出丢弃，重连后的 shell_resume 得到 unknown_shell。spec 只测了 socket.terminate()（1006）一种路径，1001 行为无测试。
- **代码证据**:

```
await cancel(code === 1006);
      resolve();
    })
  );
}
// shell-channel.mjs disconnect:
        async disconnect(unexpected) {
          const state = active;
          if (state?.link !== link) return;
          if (!unexpected || lease.aborted || !state.started || state.closing) return cancel(state);
          state.link = undefined;
          expire(state);
        }
```

- **触发路径与后果**:操作者在隔离 shell 会话中运行长任务（如编译、服务器日志跟踪）时不慎按 F5 刷新桌面页面：浏览器以 1001 关闭连接 → 网关判为干净关闭 → cancel(state) 走 state.closing 销毁容器，全部输出与运行状态丢失；重新配对后 shell_resume 报 unknown_shell。而网关注释声明「意外断线后允许同一配对短暂追赶输出」，实际只覆盖网络中断（1006）这一少见路径。
- **验证**:核验裁决 **CONFIRMED**。定级 P2 维持：事实全部核实（202 行确为 cancel(code === 1006)、disconnect 在 !unexpected 时直接 cancel、close() 走 socket.destroy + DELETE 容器、spec 三个恢复用例均只用 terminate() 即 1006），但触发依赖「用户在跑长任务时主动刷新/导航」，属特定条件；后果为会话级进程与输出丢失，磁盘产物无损、可重跑、无安全面，且主桌面端（Tauri）无 F5 手势、把 1001 视为干净关闭做容器回收是可辩护的设计；完整修复还需客户端持久化 sessionId（否则旧容器存活时 shell_open 会撞 shell_active），属多环节产品缺口而非单行代码高危 bug，够不上 P1「常见路径高危」。测试缺口（1001 路径零覆盖）与故事承诺「断线恢复输出追赶」在最常见断线方式上未兑现，值得写入报告。

#### 20. [P2] 250ms watch 轮询每次都全量 git status + 全文件哈希，无大小上限、无缓存、无降级

- **域 / 类别**:gateway-overlay / 性能
- **位置**:`gateway/overlay-capture.mjs:69`
- **问题**:每个 scan（由宿主页每 250ms 的 pull 触发，OVERLAY_HOST_POLL_MS=250，overlay-host-port.mjs:4/148）都对工作树执行完整 git status 并对每个候选文件用 createReadStream 从头到尾哈希一遍（readBlob 36-49 行）。哈希发生在 same 判重之前：即使文件内容没变、即使文件超过 512KB 载荷上限根本不会被回传，仍然每次轮询全量重读重哈希。watch 的 pending 守卫只防重叠、不降频，扫描耗时超过 250ms 时轮询退化为「背靠背连续全量重扫」，网关进程永不空闲。overlay-limits 只约束单文件载荷（OVERLAY_MAX_BYTES），对捕获扫描本身没有任何上限或降级策略。
- **代码证据**:

```
async function scan(wanted, version, range) {
    const identity = await readIdentity();
    const next = new Map();
    ...
      const status = await git(
        'status',
        '--porcelain=v2',
        '-z',
        '--no-renames',
        '--untracked-files=all',
        '--ignore-submodules=all'
      );
      for (const [path, baseOid] of worktreeCandidates(status)) {
        const prior = key === scope ? previous.get(path) : null;
        const payload = path === wanted && prior?.version === version ? range : null;
        const blob = await readBlob(root, path, identity.baseCommit.length === 40 ? 'sha1' : 'sha256', payload);
```

- **触发路径与后果**:远端工作树里有大文件被修改（几百 MB 的数据集、产物包或巨型 lockfile——超过 512KB 上限的文件照样被全量哈希）或变更文件很多时，Live updates 一开，网关进程就以 scan 时长为节奏连续满负荷读盘+哈希（每次 scan 都重新 spawn git status 并全量重读所有变更文件），永不降频。同一台 B 机上的编码模型回合、终端响应随之卡顿，LAN 验收的 overlay-capture-to-row p95 < 1s 阈值被持续击穿；用户关闭 Live updates 之前没有自愈路径。
- **验证**:核验裁决 **CONFIRMED**。事实全部属实（无缓存、无大小上限、哈希先于判重、content 每 64KB 块也触发全量 scan），但饱和后果需特定条件：Live updates 开启且变更集持续包含大文件或海量文件；普通编码会话仅为单核 10-30% 量级的持续浪费，无感。且影响限于性能降级——无崩溃、无正确性/数据/安全问题，关闭 Live updates 即恢复，按分级口径「特定条件触发」应归 P2 而非 P1（P1 要求常见路径可触发的高危缺陷，普通用法不会饱和，US-214 技术笔记也已将大仓库捕获性能知情记录为待验证风险）。仍值得写入报告：超过 512KB 传输上限必然被拒的文件仍被每 250ms 全量哈希且无任何退避，属明确设计缺陷并有放大器（content 按块全量重扫）。

#### 21. [P2] assemble 对批量总字节数与行数无上限，大仓库快照在宿主页内存一次性组装全部文件

- **域 / 类别**:gateway-overlay / 性能
- **位置**:`gateway/overlay-host-port.mjs:80`
- **问题**:assemble 只按单文件 512KB 拒绝超限行（row.size > OVERLAY_MAX_BYTES），但批次内文件数量与总字节没有上限：所有 ≤512KB 的文件字节经逐块请求全部读入宿主页内存并合成 files 对象，随后整批 postMessage（call 路径还带 transfer 列表）。rows 本身（快照元数据）同样无行数上限，网关侧 overlay_changes 单帧随之膨胀。初次快照或大范围变更时（如一次性生成上千个小资源文件），宿主页（vscode.aiao.io 内嵌 iframe）内存暴涨甚至页面崩溃；且 watch 每 250ms 都在重新组装变更集，峰值内存持续存在。
- **代码证据**:

```
async function assemble(rows) {
  const files = {};
  // 批次退出回显的路径不是删文件指令；只有实测删除行能进入 removedPaths。
  const removedPaths = [];
  const rejected = [];
  for (const row of rows) {
    if (row.change === 'deleted' || row.oid === null) removedPaths.push(row.path);
    else if (row.size > OVERLAY_MAX_BYTES) rejected.push({ path: row.path, reason: 'too_large' });
    else files[row.path] = new Uint8Array(await readBytes(row.path, row.version, row.size));
  }
  return { files, removedPaths: [...new Set(removedPaths)], rejected };
```

- **触发路径与后果**:远端工作树初次快照含大量未提交小文件（例如 1000 个各 400KB 的生成资产）：assemble 一次性把约 400MB 读进宿主页内存、再整批结构化克隆/转移给工作台，工作台 iframe 内存峰值暴涨，低内存机器上页面崩溃或宿主页被浏览器回收；后续每次 250ms watch 轮询在变更集大时重复同样的组装，内存压力持续。工作台树界面刷新与渲染随之卡顿，无分批或总量降级机制。
- **验证**:核验裁决 **CONFIRMED**。机制属实：快照含全部未提交/未跟踪文件（--untracked-files=all），assemble 仅按单文件 512KB 拒收、无批次总字节/行数上限，整批 postMessage 带 transfer，宿主页 iframe 内存峰值与总字节成正比，触发时可致页面崩溃或回收；但需工作树同时存在大量 ≤512KB 的未提交文件，属特定条件触发，且无数据丢失（Git 数据在服务端磁盘，重连可恢复），恰合 P2「特定条件触发或影响有限」；「watch 每 250ms 重复组装」表述夸大——ack 后基线前移、无变更返回空行不重读字节，但每次连接必发生的初次快照与大变更批次的一次性峰值真实存在，P2 定级维持，建议报告中按此修正表述。

#### 22. [P2] CI 不运行 verify 中的四条浏览器级网关门禁,browser-test 命名不在 CI lane 采集名单里

- **域 / 类别**:scripts-build / 测试质量
- **位置**:`project.json:163`
- **问题**:产品根 verify 门禁登记了 `aiao-desktop-gateway:browser-test`、`gateway-browser-test`、`gateway-overlay-recovery-test`、`gateway-overlay-host-test` 四条 Chromium/浏览器级测试,但 CI 的 lane 规划(ci-template.yml 的 Plan jobs)只用 `nx show projects --withTarget=<固定名单>` 收集项目,名单只有 lint/typecheck/build/test/test-browser/e2e/audit-secrets 等,不含 `browser-test` 这类名字;也没有任何 job 直接跑 `aiao-desktop:verify`。根 `aiao-desktop:test`(唯一进 CI lane 的根目标)的 dependsOn 也不含它们。因此这四条门禁在 PR CI 上从不执行,只有本机 `pnpm nx run aiao-desktop:verify` 才会跑。
- **代码证据**:

```
{
          "projects": ["aiao-desktop-gateway"],
          "target": "browser-test"
        },
        "gateway-browser-test",
        "gateway-overlay-recovery-test",
        "gateway-overlay-host-test"
```

- **触发路径与后果**:改动 apps/gateway/src/admin.mts 或 web/app.mjs(如配对码签发、Origin/Host 校验、登录 401 流程),HTTP 层 service.spec 覆盖不到的浏览器行为回归时,CI 全绿合入;管理页 Chromium 用例(browser.spec.mjs 的登录/保存配置/签发配对码/撤销)与 overlay 浏览器用例只在本机 verify 或发布验收时才第一次执行,回归延迟到发布链路才发现。已核实 scripts/ci/*.mjs 与 ci-template.yml 的 Plan jobs 均无 browser-test/gateway-browser/overlay 相关 target 查询。
- **验证**:核验裁决 **CONFIRMED**。复核属实：四条浏览器级网关门禁只在 aiao-desktop:verify 里，CI 的 --withTarget 采集名单与全部 workflows 均无 browser-test/verify，且 2026-12-06 发布验收 verify 实测在 gateway-browser-test 上失败，证明缺口有真实代价；但 gateway:test（service.spec.mjs）已覆盖同一 API 的 HTTP 层回归，浏览器行为回归在发布验收仍有兜底，影响有限且需特定条件触发，符合 P2「一般缺陷、影响有限」，不升 P1；有实证后果与可操作修复（把目标纳入 lane 采集或挂进根 test），且无「故意不进 CI」的决策记录，值得写入报告。

#### 23. [P2] gateway-test 覆盖率 include 白名单手工维护,新增 gateway 模块可静默逃逸 80% 覆盖率铁律

- **域 / 类别**:scripts-build / 测试质量
- **位置**:`project.json:47`
- **问题**:gateway-test 的覆盖率门禁用 `--test-coverage-include` 显式枚举约 40 个模块名。Node 的规则是:给了 include 时 exclude 默认为空集,只有名单内的文件计入覆盖率。新增 gateway/foo.mjs 时,foo.spec.mjs 会被 `gateway/*.spec.mjs` 正常执行,但 foo.mjs 不在白名单里,其 0% 覆盖率不参与 80% 线判定,门禁照常通过——AGENTS.md 的 80%+ 覆盖率铁律对新模块静默失效,且没有任何测试断言白名单与 gateway/ 目录的差异(对比 vivari 的 runtime-test 用清单文件驱动校验)。
- **代码证据**:

```
"command": "node --test --experimental-test-coverage --test-coverage-include=\"**/gateway/{pairing,loopback,tls-listener,operator,operator-workspace,projects,coding-worktree,worktree-sync,worktree-tools,overlay-capture,overlay-channel,overlay-feed,overlay-limits,overlay-host-port,host-tickets,overlay-repository,history-reader,history-worker,delivery-journal,chat-socket,turn-channel,coding-models,text-turn,tool-description,question-permission,workspace-file,workspace-server,workspace-path,workspace-check,workspace-grant,docker-shell-runtime,docker-shell-owner,shell-channel}.mjs\" --test-coverage-lines=80 --test-coverage-functions=80 --test-coverage-branches=80 gateway/*.spec.mjs"
```

- **触发路径与后果**:开发者新增 gateway/foo.mjs(比如新的配对通道模块)并写了 foo.spec.mjs,但忘记把 foo 加进 include 白名单:CI 的 aiao-desktop:test 照跑 foo.spec.mjs 且全绿,foo.mjs 覆盖率即使为 0 也不红;等发现时模块已合入,违背 TDD 铁律且没有自动兜底(与 plan-test-lanes.mjs「新包漏登记会静默漏测」的注释所防的问题同类)。
- **验证**:核验裁决 **CONFIRMED**。门禁完整性缺陷且漂移已实际发生：gateway/ 下 operator-cli、operator-config、overlay-host-browser 三个模块不在白名单，operator-config.spec.mjs 照常执行但源模块覆盖率不计入 80% 线，新增模块可静默逃过覆盖率铁律且无自动兜底。无运行时/用户影响、触发条件为「新增模块且忘登记」，符合 P2 定义；修复成本低（补名单或加白名单与目录差异的校验测试），事实已逐字复核、无误报风险，值得写进报告。

#### 24. [P2] prepareSqliteWasm 裸写目标文件:中断下载/写入后缓存永久损坏且不会自动重建

- **域 / 类别**:scripts-build / 可靠性
- **位置**:`scripts/vivari/prepare.mjs:131`
- **问题**:prepareSqliteWasm 下载校验后直接 `writeFile(target, bytes)` 写 864KB 的 sqlite3.wasm,是全目录唯一不走「`<pid>.tmp` + rename」原子替换的资源写入路径:buildTool(pack 包)与 runtimes.store(wheel/WASM)都先写暂存文件再 rename。进程在写入中被 Ctrl-C/崩溃杀死会留下截断文件;下一次 prepare 时 `cached` 存在,只做校验不重建,抛「缓存内容与钉死的字节数或 SHA-256 不符」并永久失败,直到操作者手动删除 node_modules/.cache/aiao-desktop/vivari/vendor/sqlite/sqlite3.wasm——与其它路径刻意防此问题的写法不一致。
- **代码证据**:

```
const bytes = await fetchVendorBytes(spec.url, 'sqlite3.wasm', fetchAsset);
  if (bytes.length !== spec.bytes || createHash('sha256').update(bytes).digest('hex') !== spec.sha256)
    throw new Error('sqlite3.wasm 下载内容与钉死的字节数或 SHA-256 不符');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, bytes);

// 对照同文件 buildTool 的写法:
  const staged = join(outputDir, `${tool.name}-pack.${process.pid}.tmp`);
  await writeFile(staged, bytes);
  await rename(staged, join(outputDir, `${tool.name}-pack.bin`));
```

- **触发路径与后果**:首次 `pnpm nx dev aiao-desktop`(或 build)执行 prepareVendor,正在写 sqlite/sqlite3.wasm 时用户按 Ctrl-C 或进程被杀:留下截断的缓存文件。此后每次 dev/build/deploy 的 prepare 都抛「sqlite3.wasm 缓存内容与钉死的字节数或 SHA-256 不符」,且 cached 分支不自动重新下载;若操作者不知道去删 node_modules/.cache/aiao-desktop/vivari/vendor/sqlite/sqlite3.wasm,开发与发布链路持续卡死(README 承诺「合格缓存完全离线复用;损坏缓存直接失败」,但这里的损坏是写入路径自身造成的,其余路径已用暂存+rename 杜绝)。
- **验证**:核验裁决 **CONFIRMED**。复核属实：prepare.mjs:131 确为裸 writeFile(target, bytes)，cached 分支（123-125）只校验不重下，且 cli.mjs/prepare.mjs 无任何 signal/清理 handler；buildTool（101-103）与 runtimes.mjs store（27-29）均走 <pid>.tmp + rename，本路径是 vendor 目录唯一非原子写入。触发窗口窄（864KB 全量下载在内存完成、哈希通过后才写盘，中断需恰好落在毫秒级 writeFile 期间，或 SIGKILL/断电），故达不到 P1「常见路径」；但一旦触发即永久自持——后续每次 dev/build/deploy 的 prepare 都 fail-fast 且无自动重建，操作者只能手动删缓存，后果重于「轻微」，且修复是照抄既有模式的三行改动。P2「特定条件触发、影响有限但真实」定级恰当，值得写入报告。

#### 25. [P2] 拖出启动条件不满足时命令静默成功，用户导出丢失且无任何反馈

- **域 / 类别**:tauri-rust / 正确性
- **位置**:`apps/tauri/src-tauri/src/file_drag.rs:138`
- **问题**:start_drag 在 files.active 已被占用或鼠标左键已松开时直接 return Ok(())，不启动原生拖放会话。前端 file-export.ts 在调用 desktop_drag_file 之前已经执行 handoff()（界面已进入导出状态），并把命令成功当作导出已发生——导出一个字节都没发生，用户却收到成功结果。
- **代码证据**:

```
{
    let mut files = state.0.lock().unwrap();
    if files.active.is_some() || !left_button_pressed() {
        return Ok(());
    }
    files.active = Some(file);
}
// file-export.ts：handoff() 先于 start(bytes)（即 invoke desktop_drag_file）执行
bytes => {
  if (!bytes || signal.aborted) return;
  finish();
  handoff();
  return start(bytes);
}
```

- **触发路径与后果**:用户在文件图标上按下鼠标拖出窗口（desktop_wait_for_file_drag 返回 true）后，前端开始异步读取文件并 base64 编码——大文件耗时数秒。期间用户松开鼠标（认为拖放已结束），随后到达的 desktop_drag_file 因 left_button_pressed() 为 false 直接返回 Ok(())：原生拖放从未开始，前端 handoff 已执行、invoke 返回成功，导出静默失败且无任何报错。另一触发路径：上一次拖放的完成回调未触发（files.active 残留），之后每次拖出都静默无效，直到应用重启。
- **验证**:核验裁决 **CONFIRMED**。事实复核全部属实：file_drag.rs:138 在设置 active 前对「已被占用或左键已松开」直接 Ok(())；前端 handoff() 已执行、invoke<void> 不检查结果，仅 rejection 走 toast，提前松手时导出静默失败且零反馈。但影响有限：源文件无损、可重试，小文件（read+base64+IPC 仅数十毫秒）与验收文档「按住直到出现可放置」的 happy path 均正常，触发集中在大文件这一特定条件，未达 P1「常见路径高危」标准，P2 恰当，值得写入报告。

#### 26. [P2] 每次成功拖出的文件在系统临时目录保留到应用退出，无界增长

- **域 / 类别**:tauri-rust / 性能
- **位置**:`apps/tauri/src-tauri/src/file_drag.rs:25`
- **问题**:FileDragState::complete 把每次成功拖出（Dropped）的 StagedFile 压进 dropped，StagedFile 持有 TempDir——即临时目录里一份完整导出文件的副本。dropped 只在 main.rs 的 RunEvent::Exit 里 clear()，会话期间没有任何回收路径，导出次数越多临时盘占用越大。
- **代码证据**:

```
fn complete(&self, dropped: bool) {
    let mut files = self.0.lock().unwrap();
    if let (Some(file), true) = (files.active.take(), dropped) {
        files.dropped.push(file);
    }
}

pub fn clear(&self) {
    *self.0.lock().unwrap() = DragFiles::default();
}
// main.rs：唯一回收点在应用退出
tauri::RunEvent::Exit => {
    app.state::<file_drag::FileDragState>().clear();
```

- **触发路径与后果**:拖出是安装版的主要导出路径（FileExport.track → desktop_drag_file）。用户在一次长会话中反复拖出大文件（视频、大文档）：每次成功拖出都在系统临时目录留下一份完整副本（TempDir 存活），10 次 2GB 文件即多占约 20GB 临时盘，磁盘告急前没有任何回收机制；macOS 的系统周期清理也不回收仍被应用持有的目录。仅在退出应用时统一清理。
- **验证**:核验裁决 **CONFIRMED**。独立复核确认事实链无误：file_drag.rs:25 在 Dropped 时将持有 TempDir 的 StagedFile 压入 dropped，main.rs:228 仅在 RunEvent::Exit 调 clear()，会话内无任何数量/时间上限；file-export.ts:83-95 证实拖出是安装版主导出路径（全量字节写入临时目录），且 file_drag.rs:247 测试表明保留是刻意的（供拖放目标事后读取）但无裁剪。影响为长会话重复拖大文件的真实无界临时盘增长（10×2GB≈20GB），但无数据丢失/正确性/安全影响且退出即清，属「特定条件触发、影响有限」的一般缺陷，P2 恰当，值得写入报告。

#### 27. [P2] 提醒行的到期日按钮 aria-label 硬编码英文，绕过 i18n（同一行 fresh 分支用的是翻译键）

- **域 / 类别**:web-apps-c / 规范违反
- **位置**:`apps/web/src/app/apps/reminders/reminders.html:209`
- **问题**:库里提醒行的「到期日」按钮用拼接的英文串做可访问名称，界面其他名称都走 i18n 目录（对比上方 fresh 分支用 apps.reminders.setDueDateNow 键）。中文界面下读屏读出英文标签，违反产品 a11y 名称规范与桌面 i18n 约定（ADESK-US-132）。
- **代码证据**:

```
<button
  class="due-btn"
  [attr.aria-label]="'Set due date, now ' + item.due"
  (click)="openDue($event, item)"
  data-rdue
```

- **触发路径与后果**:zh-CN 环境下读屏用户聚焦该按钮时听到英文「Set due date, now Today」，与界面语言不一致；且该串不在任何翻译目录里，语言切换无法修复。
- **验证**:核验裁决 **CONFIRMED**。复核确认事实无误：第 209 行硬编码英文 aria-label 且全仓唯一，openDue 无运行时兜底，aria-label 完全覆盖可访问名称。触发条件为 zh-CN（产品主语言）+ 读屏用户聚焦已保存提醒的到期日按钮，属特定条件触发、影响限于单控件，符合 P2 定义；无数据/安全后果不到 P1；违反已关闭需求 ADESK-US-132 且为同文件唯一 i18n 例外，非可忽略的观感问题，不降 P3。

#### 28. [P2] 提醒行是可聚焦的自绘交互元素（tabindex=0 + Backspace 删除）但没有 role 与可访问名称

- **域 / 类别**:web-apps-c / 规范违反
- **位置**:`apps/web/src/app/apps/reminders/reminders.html:96`
- **问题**:行 div 带 tabindex="0" 并处理 Backspace/Delete 删除（rowKey），属于自绘交互元素；按产品 a11y 铁律「自绘元素写 role 加 tabindex=0」与 ADESK-US-108 的名称与角色要求，它缺少 role（如 listitem）与 aria-label，读屏聚焦到一个无名容器，既不知道这是什么，也听不到「按退格删除」的提示。
- **代码证据**:

```
<div
  class="rem"
  [attr.data-draft-id]="item.fresh ? item.id : null"
  [attr.data-ri]="item.fresh ? null : item.id"
  (appContextMenu)="rowMenu($event, item)"
  (focusout)="leaveDraft($event, item)"
  (keydown)="rowKey($event, item)"
  (pointerdown)="dragStart($event, item)"
  ...
  tabindex="0"
>
```

- **触发路径与后果**:键盘/读屏用户 Tab 遍历列表时焦点停在无名称、无角色的 div 上，读屏只念内容片段，无法得知该行可用 Backspace 删除；与同一页面上具备 aria-label 的按钮形成不一致的无障碍体验。
- **验证**:核验裁决 **CONFIRMED**。复核属实：行 div 是真实 Tab 停靠点，Backspace/Delete 是键盘用户删除已存提醒的唯一且无任何提示的路径，读屏聚焦到无名无角色的容器，违反 AGENTS.md 第 52/55 行项目级可访问性铁律（ADESK-US-108 虽把内置应用逐项无障碍列为 Out of Scope，但 AGENTS.md 已推广为全部新代码的规则）。影响限于键盘/读屏用户的可达性与可发现性，鼠标/触屏路径正常，无数据丢失或安全风险，属「特定条件触发、影响有限」的一般缺陷，P2 恰当；因是唯一键盘删除路径上的语义缺陷且违反铁律，值得写入报告。

#### 29. [P2] 设置与新环境对话框缺 FocusTrap 且背景未 inert，CodingEnvironmentDialog.escape() 死代码、Escape 无法关闭

- **域 / 类别**:web-apps-coding / 规范违反
- **位置**:`apps/web/src/app/apps/coding/coding-environment-dialog.ts:60`
- **问题**:AGENTS.md 浮层约定：打开时焦点进入浮层、Tab 不漏到下面的桌面（FocusTrap 或背景 inert）。coding-settings 与新环境对话框都没有 appFocusTrap，appModalVisible（coding.ts 248 行）只含 searchVisible/workspaceVisible，两个对话框打开时背景不 inert——Tab 会把焦点漏到被遮罩的桌面控件。此外 CodingEnvironmentDialog.escape() 在模板中没有任何绑定（只有登记表单状态的 (keydown.escape)），选择状态下按 Escape 无法关闭对话框；openSettings() 打开时焦点也不进入对话框。
- **代码证据**:

```
protected escape(): void {
  if (this.adding()) this.cancelRegistration();
  else this.back.emit();
}
/* grep 确认：coding-environment-dialog.html 无任何 (keydown.escape) 绑定到 escape()（仅表单的 cancelRegistration），
   coding-settings.html / coding-environment-dialog.html 均无 appFocusTrap；
   coding.ts: appModalVisible = computed(() => this.searchVisible() || this.workspaceVisible()) —— settingsVisible 与环境对话框不在其中 */
```

- **触发路径与后果**:键盘用户打开设置或新环境对话框后继续按 Tab：焦点从对话框按钮直接漏到背后被遮罩的桌面（会话侧栏、发送按钮等），用户看不见焦点落在哪、再按回车会误操作背景控件；在新环境对话框的选择状态下按 Escape 无任何反应（只能点「取消」按钮），与同域 history-search/workspace 对话框（appFocusTrap + Escape + 背景 inert）的行为不对称。
- **验证**:核验裁决 **CONFIRMED**。逐项复核属实：escape()（第 60 行）确为死代码、选择态按 Escape 无反应；appModalVisible 不含两个新对话框致背景不 inert、Tab 焦点漏到被遮罩桌面；两对话框均无 appFocusTrap，违反 aiao-desktop/AGENTS.md 第 56 行浮层约定。影响限于键盘用户打开这两个对话框时的焦点导航（无数据丢失、无安全风险、鼠标路径与核心功能不受影响），属"特定条件触发、影响有限"，P2 定级恰当；因违反项目自身无障碍约定、与同域对话框行为不对称且含死代码，非 P3 轻微项，且键盘用户按 Tab 即可复现，值得写入评审报告。

#### 30. [P2] selectProject 无超时：网关不回 project_selected 时 projectSwitching 永久卡死，UI 全面锁定

- **域 / 类别**:web-apps-coding / 可靠性
- **位置**:`apps/web/src/app/apps/coding/coding-session.ts:546`
- **问题**:project_select 是唯一没有超时/兜底的请求类型：renameSession 12s、session_search 12s、worktree 请求 10s、worktree_sync 50s、overlay 30s、host_ticket 10s 均有超时，projectRequest 没有任何超时或错误恢复路径。只要连接未断而网关不回 project_selected（如宿主在处理项目切换时挂起），projectSwitching 恒为 true，canSwitchSession 与 canSubmitToProject 永久为 false。
- **代码证据**:

```
selectProject(id: string): boolean {
  if (!this.ready() || !this.projectSelection() || !this.canSwitchSession() || id === this.projectId()) return false;
  if (!this.projects().some(project => project.id === id)) return false;
  const requestId = crypto.randomUUID();
  this.projectRequest = { id, requestId };
  this.projectSwitching.set(true);
  this.projectStatus.set(null);
  this.send({ kind: 'project_select', id, requestId });
  return true;
}
```

- **触发路径与后果**:用户切换网关项目时宿主进程在 project_select 处理中挂起（连接保持打开，不触发 lost/disconnect）：projectSwitching 永远为 true → canSwitchSession() 恒 false（新建/切换会话、环境切换全部禁用）、canSubmitToProject() 恒 false（输入框 disabled），且没有任何提示或超时解锁；用户只能手动断开重连整条网关会话。spec（coding-session.spec.ts 1638-1685）只测正常应答路径，未覆盖无应答。
- **验证**:核验裁决 **CONFIRMED**。定级 P2 恰当：触发需宿主/网关在 project_select 处理中挂起或丢包且 TCP 保持存活（GatewayConnection 仅 8s 连接超时、无心跳，已复核），属特定条件而非常见路径，不符 P1；触发后会话全面锁死且无超时解锁，只能手动断连恢复，非同文其余请求类型（均有 10s~50s 超时）的降级缺陷，也不该降到 P3；无数据丢失，影响有限但真实，值得写入报告。唯一瑕疵是 switching 时有被动文案 openingFolder，「没有任何提示」表述略过，但定性不受影响。

#### 31. [P2] requestOverlay 30 秒超时直接拆除整条网关连接，后台回显轮询一次卡顿即可杀断进行中的对话

- **域 / 类别**:web-apps-coding / 可靠性
- **位置**:`apps/web/src/app/apps/coding/coding-session.ts:948`
- **问题**:所有请求类型里只有 overlay 的超时不是拒绝自身请求而是 this.disconnect('unreachable')：rename/search/worktree/sync/hostTicket 的超时都只 settle 自己的 promise。而 overlay_pull 是「实时回显」开关下的 250ms 定时轮询（coding.ts 433 行），意味着任意一次网关停顿超过 30 秒（大仓库 git 操作、宿主繁忙）都会把整条连接连同进行中的回合一起拆掉。
- **代码证据**:

```
private async requestOverlay(frame: object): Promise<Record<string, unknown>> {
  const repository = this.repository();
  if (!this.canSubmitToProject() || !this.canSyncOverlay() || !repository || this.overlayRequest)
    throw new Error('Overlay unavailable');
  const request = Promise.withResolvers<Record<string, unknown>>();
  this.overlayRequest = request;
  const timeout = setTimeout(() => this.disconnect('unreachable'), 30_000);
```

- **触发路径与后果**:用户勾选「实时回显」（coding.html 1152-1154，每 250ms 一次 overlay_pull）并同时发起一个长回合：网关因大仓库 git 操作停顿 >30s → 定时器触发 disconnect('unreachable') → resetConnectionView 把进行中的回合标为 result:'disconnected'、continuation 清空、回显开关被 refreshOverlay 的 catch 复位——一次与对话无关的后台同步卡顿，导致当前回合丢失且整会话断开重连。
- **验证**:核验裁决 **CONFIRMED**。触发需同时满足「实时回显开启 + 长回合进行中 + 网关连续 30 秒未响应」三个条件，属特定条件触发而非常见路径；后果是当前回合丢失、用户重发即可恢复，无持久化数据损坏或安全问题，影响有限但非纯降级（回合丢失 + 整连接重建 + 回显开关被复位），P2 定级与「特定条件触发」定义完全吻合，行号 948 与全部事实链经独立读码核实无误。

#### 32. [P2] 日历日/周视图的「现在」红线不随时间走动，长时间停留指示错误时刻

- **域 / 类别**:web-apps-comm / 正确性
- **位置**:`apps/web/src/app/apps/calendar/calendar.ts:219`
- **问题**:columns computed 在重算时才取 `const now = new Date()` 计算 nowTop；它的依赖（view/year/month/day 信号与事件活查询）不变就永不重算。CalendarApp 没有注入每秒跳动的共享 Clock 服务（同一 services/clock.ts 已被 facetime 的 calls() 用于刷新 Just now），因此红线只在切换视图/日期或事件变化时更新一次，之后冻结在旧位置。同样地 today 高亮与迷你月历的 today 也不会在午夜自动翻转。
- **代码证据**:

```
protected readonly columns = computed<readonly ColumnView[]>(() => {
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    return this.days().map(date => {
      const today = date.toDateString() === now.toDateString();
      const events = this.store.on(date.getFullYear(), date.getMonth(), date.getDate());
      ...
        nowTop: today ? (nowMinutes / 60 - FIRST_HOUR) * HOUR_ROW : null
      };
    });
  });
```

- **触发路径与后果**:用户早上 9 点打开日视图，窗口一直开着；下午 5 点再看时红色「现在」线仍停在 9 点的位置（期间没有切换视图、事件也没变化，computed 不重算），把过期时刻当作当前时刻显示，误导用户安排日程；午夜过后「今天」高亮也停留在昨天。
- **验证**:核验裁决 **CONFIRMED**。P2 与真实影响匹配：桌面日历整日挂在前台是常见路径，无事件写入、无视图/日期切换时红线可冻结数小时并误导排期，午夜后 today 高亮也不翻转，同类问题波及 mini/upcoming/cells/months 五处 computed；但不损数据、不崩溃、不阻塞操作，且任何交互或事件写入即自动恢复，达不到 P1，又明显重于 P3 的装饰性瑕疵。代码库已有 services/clock.ts 可复用修复（facetime.ts:52 即其用法），修复成本低，值得写入报告。

#### 33. [P2] 通讯录列表行缺 role 与空格键处理，工具栏与表单按钮不写 tabindex="0"

- **域 / 类别**:web-apps-comm / 规范违反
- **位置**:`apps/web/src/app/apps/contacts/contacts.ts:56`
- **问题**:联系人列表行是自绘 div：写了 tabindex="0" 与 (keydown.enter)，但按 ADESK-US-108「自绘元素写 role 加 tabindex=0，并同时处理 Enter 与空格」的要求缺三样：没有 role（读屏报成无名 generic 元素）、没有 aria-pressed/aria-selected 表示选中行、不处理空格键（div 上按空格无任何反应）。另外工具栏与表单里的原生按钮（data-new-contact、data-contact-save、data-contact-edit 等）没有显式 tabindex="0"，按 AGENTS.md 的 WebKit 规则在 Safari 下会被 Tab 跳过。
- **代码证据**:

```
@for (contact of filteredContacts(); track contact.id; let i = $index) {
            <div
              class="si"
              [attr.data-ci2]="i"
              [attr.data-contact-id]="contact.id"
              [class.on]="contact.id === current()?.id"
              (appContextMenu)="menu($event, contact.id)"
              (click)="select(contact.id)"
              (keydown.enter)="select(contact.id)"
              (keydown)="rowKey($event)"
              style="height: 30px"
              tabindex="0"
            >
```

- **触发路径与后果**:读屏用户在联系人列表上听到的是一串没有名称的 generic 行，不知道当前选中了谁；按惯例用空格键激活行时没有任何反应（必须用 Enter）；Safari 键盘用户 Tab 跳过新建/保存/编辑/删除按钮，只能靠方向键与 Enter 操作列表行。
- **验证**:核验裁决 **CONFIRMED**。我复核了 contacts.ts（第 56-67 行行 div 仅 tabindex=0 + keydown.enter + rowKey，rowKey 只处理上下方向键、空格无响应，无 role/aria-selected；88/176/183/228/231 行原生按钮未显式写 tabindex=0）与 AGENTS.md「前端约定（可访问性）」：规则明确要求自绘元素 role+tabindex=0 并同时处理 Enter 与空格、原生按钮显式 tabindex=0（WebKit Safari 只停显式 tabindex），且 maps/web-app/settings 同仓按钮都显式写了，故事与 decisions 无 contacts 豁免，属新代码违反项目显式约定。影响限于键盘/读屏用户的特定条件（Safari Tab 跳过按钮、读屏听不到选中态、空格不激活），鼠标与 Chrome 键盘路径不受影响，另有 ⌘N/⌘S/⌘⌫ 菜单快捷键兜底新建/保存/删除，故定 P2 恰当；但这是整页违反明确约定且有真实受影响用户群、修复成本低，值得写进报告。

#### 34. [P2] FaceTime 通话列表 tabindex="-1" 且按钮不写 tabindex="0"，键盘路径整体失效

- **域 / 类别**:web-apps-comm / 规范违反
- **位置**:`apps/web/src/app/apps/facetime/facetime.html:31`
- **问题**:通话记录行是带 (keydown.enter) 的 div，但 tabindex="-1" 且无任何 roving/focus 管理，键盘永远无法聚焦到行上，Enter 处理器是死代码；面板内全部按钮（data-ftnew、data-ftmute、data-ftend、data-ftcam、data-ftcall 以及重试/放弃按钮）和 NewFaceTime 面板按钮都没有显式 tabindex="0"——按 AGENTS.md「WebKit 下没写 tabindex 的原生按钮也会被 Tab 跳过」的规则，Safari 键盘用户连拨号/挂断/静音都到不了。违反 ADESK-US-108「可聚焦」「不要再写 tabindex=-1 来绕 lint」铁律。
- **代码证据**:

```
@for (call of calls(); track $index; let i = $index) {
        <div
          class="si"
          [attr.data-fti]="i"
          [class.on]="i === selected()"
          (click)="select(i)"
          (keydown.enter)="select(i)"
          style="height: 46px; align-items: center"
          tabindex="-1"
        >
```

- **触发路径与后果**:键盘用户打开 FaceTime：Tab 停在不到任何一条通话记录（全部 tabindex="-1"），也停不到 New FaceTime、拨号、挂断、静音、摄像头按钮（WebKit 无显式 tabindex 跳过）；整个应用只剩窗口 chrome 可操作，选通话、发起与结束通话全部只能靠鼠标。
- **验证**:核验裁决 **CONFIRMED**。亲自复核属实：facetime.html:31 行 div 带 tabindex="-1" 且无注释无 roving，全部面板按钮与 new-facetime 按钮均为无显式 tabindex="0" 的原生 button，违反 AGENTS.md 第 52-53 行现行铁律（WebKit 默认 Tab 跳过无 tabindex 按钮、-1 仅三种带注释用途）；影响限于单个内置应用的键盘路径（行列表任何浏览器均不可聚焦，按钮在 WebKit 默认设置下不可达），无数据损失与安全问题，符合 P2「特定条件触发、影响有限」，且属明确违反铁律的真实缺陷，值得写入报告。

#### 35. [P2] 百分比后按运算符：挂起的运算被静默丢弃，链式计算得出错误结果

- **域 / 类别**:web-apps-d / 正确性
- **位置**:`apps/web/src/app/apps/calculator/calculator-engine.ts:92`
- **问题**:percent() 在算式中把 fresh 置为 true，随后按运算符时 operator() 的链式计算条件 `!state.fresh` 为假，直接用百分比值覆盖 acc，把挂起的运算（如 200+）丢掉，后续等号基于错误累计值计算。与引擎自己声明的「连按运算符时先把前一步算完，和真机一样」以及 pct 后按 = 得 220 的既有语义相矛盾。
- **代码证据**:

```
const operator = (state: CalcState, op: CalcOperator): CalcState => {
  const b = parseFloat(state.cur);
  if (state.op !== null && state.acc !== null && !state.fresh) {
    const acc = apply(state.acc, b, state.op);
    return { ...state, acc, cur: toText(acc), op, fresh: true, lastOp: null };
  }
  return { ...state, acc: b, op, fresh: true, lastOp: null };
};
// ...
const percent = (state: CalcState): CalcState => {
  const b = parseFloat(state.cur);
  if (state.op !== null && state.acc !== null) return { ...state, cur: toText((state.acc * b) / 100), fresh: true };
  return { ...state, cur: toText(b / 100), fresh: false };
};
```

- **触发路径与后果**:依次按 200 + 10 %：state 为 {acc:200, op:'add', cur:'20', fresh:true}。接着按 + ：operator() 因 fresh=true 跳过链式计算，返回 acc=20（原 200 被覆盖）。再按 5 = ：apply(20,5,'add') → 显示 25。而引擎语义下（pct 结果仍留在挂起链中，= 给 220 已被测试钉死）应先算 200+20=220 再 +5，结果应为 225；200+10%−2= 同理得 18 而非 218。calculator-engine.spec.ts 只覆盖了 pct 后按 = 与数字两种路径，pct 后按运算符无测试，回归无法拦截。
- **验证**:核验裁决 **CONFIRMED**。实机复跑引擎确认：200+10%+5= 得 25（应 225）、200+10%-2= 得 18（应 218），percent() 第 92 行 fresh:true 使 operator() 第 63 行链式条件跳过、挂起的 200+ 被静默覆盖，与引擎行 60 注释及 spec 钉死的「% 后 = 得 220」语义矛盾。P2 定级准确：特定按键序列触发（pct 后按运算符，常见路径 pct+= 与 pct+数字均有测试且正常）、仅显示错误结果、无崩溃无数据丢失、按 = 或重输可绕过，未达 P1「常见路径」门槛；但它是计算器核心功能上的静默算错，非装饰性问题，不应降 P3。

#### 36. [P2] font-book 集合切换按钮（及 about、disk-utility 若干按钮）没有 tabindex，Safari 键盘不可达

- **域 / 类别**:web-apps-d / 规范违反
- **位置**:`apps/web/src/app/apps/font-book/font-book.html:8`
- **问题**:字体册侧栏的「全部/收藏/最近使用」集合按钮未写 tabindex="0"，违反产品 AGENTS.md 的 a11y 铁律（同文件 39 行字体族行与 96 行启停按钮都写了）。同类遗漏还有 about.ts:32 的 more-info 按钮、disk-utility.html:88 与 91 行的更新/卸载按钮（该文件其余按钮均写了 tabindex）。
- **代码证据**:

```
@for (entry of collections; track entry.id) {
  <button
    class="si"
    [attr.aria-current]="collection() === entry.id ? 'page' : null"
    [attr.data-fcol]="entry.id"
    [class.on]="collection() === entry.id"
    (click)="setCollection(entry.id)"
    type="button"
  >
```

- **触发路径与后果**:Safari/macOS 默认键盘设置下，Tab 顺序跳过字体册的集合切换按钮、关于窗口的更多信息按钮、磁盘工具安装版的更新/卸载按钮；键盘用户无法切换收藏/最近使用视图、无法打开系统设置或发起更新/卸载操作，与 ADESK-US-108 的「可点击必须键盘可达」要求相悖。
- **验证**:核验裁决 **CONFIRMED**。亲验属实：font-book.html 第 8 行集合按钮无 tabindex（同文件 32/90 行同级元素有）、about.ts more-info 与 disk-utility.html 88/91 行更新/卸载按钮同样遗漏，AGENTS.md 铁律明文「WebKit macOS 默认 Tab 跳过无 tabindex 的原生按钮」。影响限定于 macOS WebKit 键盘导航这一特定条件且仅涉三应用少数按钮，无数据/安全风险，不足 P1；但违反仓库级铁律并导致「切收藏/最近、打开设置、更新/卸载」在目标平台（Tauri WKWebView）对键盘用户完全不可达，属功能不可达而非轻微降级，P2（特定条件触发、影响有限）与之精确匹配；修复只需补 tabindex="0" 且同文件有先例，值得写入报告。

#### 37. [P2] saltline 游戏文档未定义桥接时窗口永远停在 pending，无错误提示与重试

- **域 / 类别**:web-apps-d / 可靠性
- **位置**:`apps/web/src/app/apps/saltline/saltline.ts:87`
- **问题**:loaded() 只在 contentWindow.saltlineDesktop 存在时建立桥接并上报状态；若 saltline.html 加载失败（部署路径错误、Pages 重写缺失、网络失败）或游戏脚本初始化早期抛错未定义桥接，win.resourceState 永远停在构造时设的 'pending'，活动监视器一直显示「正在启动」，窗口内黑屏且没有任何错误提示或重试入口。同产品 web-app 对集成应用有完整失败面板（reason + retry），saltline 没有等价路径。
- **代码证据**:

```
protected loaded(): void {
  this.unsubscribe?.();
  const view = this.frame().nativeElement.contentWindow as (Window & { saltlineDesktop?: SaltlineBridge }) | null;
  const bridge = view?.saltlineDesktop;
  if (bridge) {
    this.bridge.set(bridge);
    this.unsubscribe = bridge.subscribe((state, error) => {
      this.win.resourceState.set(state);
      this.win.resourceFailure.set(error);
    });
  }
  if (this.wm.focused() === this.win) this.focusGame();
}
```

- **触发路径与后果**:部署后 public/saltline.html 缺失或 404（Pages 的 308 改写未覆盖新路径、静态资源发布失败），或游戏脚本因浏览器 API 缺失在定义 saltlineDesktop 之前抛错：iframe 的 load 事件照常触发，bridge 为 undefined，订阅与状态上报都不发生。窗口从此固定显示 resourceState='pending'（activity-monitor 中「starting」），画面为纯黑 .saltline 背景，用户无任何原因提示、无重试按钮，只能关窗重开（同样失败）。
- **验证**:核验裁决 **CONFIRMED**。独立复核确认：saltline.ts 第 87 行仅在桥接存在时才订阅，resourceState 停在构造时的 pending（映射为「正在启动」），activity-monitor 无 failure 即不显示任何错误，且无重试入口；web-app 有完整失败面板（reason+retry+新标签页），不对称属实。真实触发限于文档级加载失败（404/部署路径错误/网络失败）——桥接在 saltline.html 第 57 行早期定义、游戏内部错误有自身 fatal 界面，且有 CI smoke realGameBoots 守卫，故非 P1；但本仓库 _redirects 注释已证明 Pages 对 .html 的改写是已知脆弱点，一旦触发窗口永久黑屏卡 starting、无诊断无重试，属特定条件触发的真实缺口，P2 恰当，值得写进报告。

#### 38. [P2] stocks 时间范围按钮组没有 tabindex，Safari 键盘用户无法切换走势图

- **域 / 类别**:web-apps-d / 规范违反
- **位置**:`apps/web/src/app/apps/stocks/stocks.html:112`
- **问题**:详情区 10 个时间范围按钮（1D～10Y）均未写 tabindex="0"，违反产品 AGENTS.md 的 a11y 铁律；同一模板里自选行（56 行）与加号按钮（37 行）都写了，唯独 @for 生成的范围按钮漏掉。
- **代码证据**:

```
@for (item of ranges; track item[0]) {
  <button
    class="btn"
    [attr.data-range]="item[0]"
    [style.background]="item[0] === range() ? 'var(--blue)' : null"
    [style.color]="item[0] === range() ? '#fff' : null"
    (click)="range.set(item[0])"
    style="height: 22px; padding: 0 9px; font-size: 11px"
  >
    {{ item[0] }}
  </button>
}
```

- **触发路径与后果**:Safari/macOS 默认键盘设置下，用户 Tab 浏览股票窗口：焦点会跳过全部 10 个时间范围按钮（1D/1W/1M/3M/6M/YTD/1Y/2Y/5Y/10Y），键盘用户完全无法切换走势图时间范围，只能改用鼠标。
- **验证**:核验裁决 **CONFIRMED**。定级 P2 恰当：触发条件限定在 Safari/macOS 默认键盘设置这一特定环境，影响面仅为走势图时间范围一组按钮（鼠标用户与其他浏览器键盘用户不受影响），符合「特定条件触发或影响有限」；但违反产品 AGENTS.md 第 52 行明文 a11y 铁律、同模板 37/56 行均遵守而唯独此处遗漏，键盘用户完全失去切换时间范围的能力，且修复仅需补 tabindex="0"，故不降 P3、值得写入报告。

#### 39. [P2] web-app 失败面板的重试按钮与打开链接没有 tabindex，Safari 键盘用户无法恢复失败应用

- **域 / 类别**:web-apps-d / 规范违反
- **位置**:`apps/web/src/app/apps/web-app/web-app.html:30`
- **问题**:失败状态的唯一恢复控件（Try Again 按钮）与「在新标签页打开」链接未写 tabindex="0"，违反产品 AGENTS.md 的 a11y 铁律（「可点击的元素必须能用 Tab 键到……显式写出 tabindex="0"：WebKit（Safari）在 macOS 默认设置下，Tab 只会停在带显式 tabindex 的元素和输入框上，没写 tabindex 的原生按钮也会被跳过」）。同一模板里的关闭确认对话框按钮（88/94 行）都写了 tabindex，唯独失败面板漏掉。
- **代码证据**:

```
<div class="webapp-actions">
  <button class="btn pri" (click)="retry()" data-webapp-retry type="button">
    {{ i18n.t('shell.window.tryAgain') }}
  </button>
  <a class="btn" [href]="app.web.url" data-webapp-open rel="noopener" target="_blank">
    {{ i18n.t('apps.webApp.openInNewTab') }}
  </a>
</div>
```

- **触发路径与后果**:集成应用（如 Aiao Code）启动失败后窗口显示失败面板。Safari/macOS 默认键盘设置下用户按 Tab，焦点不会落到 Try Again 按钮与打开链接上——这正是 ADESK-US-108 要消除的「看得见点不到」：键盘用户无法重试，只能关闭窗口重新打开（结果同样失败）或用鼠标。已确认代码库无全局补写 tabindex 的机制，且同文件、同组件族其他按钮均显式写了 tabindex="0"，属遗漏而非有意设计。
- **验证**:核验裁决 **CONFIRMED**。P2 恰当：触发限定于 WebKit 引擎 + 键盘用户（Chrome 原生按钮可 Tab 到、鼠标可绕行），影响有限不达 P1；但违反 AGENTS.md 无条件 a11y 铁律、同文件关闭确认按钮已写 tabindex 证明是遗漏，且 D-19 增补明确 Tauri macOS 用 WKWebView（WebKit）、失败面板是唯一恢复路径，不能降 P3；修复仅需两处加 tabindex="0"。

#### 40. [P2] freeform 保存失败后关闭窗口会丢弃挂起的最新编辑（无 beforeClose/confirmClose 防护）

- **域 / 类别**:web-apps-media / 可靠性
- **位置**:`apps/web/src/app/apps/freeform/freeform-save.ts:11`
- **问题**:FreeformSave 的待写快照只存在于内存 pending 字段，而 FreeformApp 既没有订阅 win.beforeClose 也没有设置 confirmClose/hasUnsavedChanges（grep 确认整个 freeform 目录无任何关闭防护）。写入失败时错误横幅出现、导航被禁，但用户仍可直接点红绿灯关窗，pending 里的最新编辑永久丢失。对比：语音备忘录对 dirty 状态设置 confirmClose 阻止关窗，音乐窗口订阅 beforeClose 释放播放器。
- **代码证据**:

```
export class FreeformSave {
  private pending: BoardChange | null = null;
  private inFlight = Promise.resolve();

  readonly saving = signal(false);
  readonly failure = signal<unknown>(null);

  constructor(private readonly write: (elements: PlaitElement[]) => Promise<unknown>) {}

  async capture(elements: PlaitElement[]): Promise<void> {
    this.pending = { elements };
    if (this.failure() === null) await this.retry();
  }
```

- **触发路径与后果**:用户在画板上创作时本地库写入失败（磁盘错误/配额耗尽）→ 错误横幅出现，pending 保留最新画布快照；用户未点「重试」而是直接点击窗口红绿灯关闭 → 组件销毁，FreeformSave 连同 pending 一起被回收，自上次成功保存以来的全部笔画/图片/文字永久丢失。
- **验证**:核验裁决 **CONFIRMED**。独立复核确认机制属实：freeform 目录无任何 beforeClose/confirmClose/hasUnsavedChanges，closeWindows 在无 confirmClose 时（window-manager.ts:581）直接 closeApproved 不经协商，pending 是唯一保存载体，关窗即随 GC 永久丢失；触发需本地库写入失败叠加用户无视错误横幅关窗，属特定条件触发而非常见路径，P2 恰当。但后果为画布创作数据永久丢失，且同库兄弟应用已有防护先例（voice-memos 设 confirmClose 阻止脏关窗、music 订阅 beforeClose），AC 亦未豁免，值得写入报告。

#### 41. [P2] freeform 插入图片无大小上限，整图 base64 内嵌画板 JSON，之后每次编辑都整板重写

- **域 / 类别**:web-apps-media / 性能
- **位置**:`apps/web/src/app/apps/freeform/freeform-surface.ts:199`
- **问题**:image() 用 FileReader 把整张原图读成 data URL（freeform.html 的 accept 只过滤扩展名，代码里没有任何大小检查），并经 DrawTransforms.insertImage 存进画板 elements。此后每一笔编辑：onBoardChange → changed.emit(structuredClone(change.children)) → FreeformSave 把含几十 MB base64 串的整板 JSON 全量写入 SQLite（FreeformLibrary.update 整行更新）。图片越大，每次笔画都要 clone + 序列化 + 重写整行，画布越画越卡、库文件急剧膨胀。同项目照片应用对图片有 32MB 上限（MAX_IMAGE_BYTES），freeform 完全没有。
- **代码证据**:

```
async image(file: File): Promise<void> {
  const board = this.board();
  if (!board) return;
  const url = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  ...
  DrawTransforms.insertImage(board, { url, width, height }, [x - width / 2, y - height / 2]);
  this.select();
}
```

- **触发路径与后果**:用户插入一张 30MB 的照片 → elements JSON 中多出约 40MB 的 base64 字符串；此后每画一笔：structuredClone 复制整个 40MB 串、JSON.stringify 再整行写 SQLite。持续创作时每次落笔的延迟与内存抖动随图片变大而显著恶化，长会话下库文件被反复重写几十上百倍体积的数据。
- **验证**:核验裁决 **CONFIRMED**。事实链复核属实：freeform-surface.ts:199 的 readAsDataURL 无大小检查，freeform 目录无任何压缩逻辑（freeform-images.ts 仅渲染），每次编辑经 structuredClone(change.children) → FreeformSave 整板 JSON 全列重写 SQLite，大图下持续创作性能劣化与库膨胀成立；但触发需插入数 MB 以上图片、后果为性能/体积而非数据损坏或安全风险，属「特定条件触发、影响有限」的一般健壮性缺陷，P2 恰当（同项目 photos 已有 32MB MAX_IMAGE_BYTES 可复用，修复路径明确，值得入报告）。行号 199 精确指向问题代码，无需修正。

#### 42. [P2] music 曲库全部可点击项 tabindex="-1" 且无 roving 入口，键盘用户完全到不了曲库

- **域 / 类别**:web-apps-media / 规范违反
- **位置**:`apps/web/src/app/apps/music/music.html:17`
- **问题**:侧栏视图项、歌曲行、专辑格、歌手格全部写成 tabindex="-1"，整个窗口没有任何 tabindex="0" 的入口（Tab 只落在搜索框和底部五个控制按钮上）。rowKey 的方向键导航只在焦点已在某一行上时才生效，而键盘用户永远无法把焦点放进行。这违反 AGENTS.md 可聚焦铁律：可点击元素必须能 Tab 到；tabindex="-1" 的正当用途之一 roving tabindex 要求整组有一个 tabindex="0"，这里一个都没有。对比照片应用：网格同样用 -1，但有 body[tabindex=0] 入口 + 方向键 roving + focusTile 兜底。
- **代码证据**:

```
<div
  class="si"
  [attr.data-mv]="item[0]"
  [class.on]="view() === item[0]"
  (click)="open(item[0])"
  (keydown.enter)="open(item[0])"
  tabindex="-1"
>
...
<div
  class="mu-song"
  [attr.data-si]="row.index"
  ...
  (click)="picked.set(row.index)"
  (dblclick)="play(row.index)"
  (keydown)="rowKey($event, n)"
  tabindex="-1"
>
```

- **触发路径与后果**:键盘（或 VoiceOver）用户打开音乐窗口：Tab 依次经过搜索框、上一首/播放/下一首、随机、重复按钮，侧栏视图、专辑页、歌手页、歌曲行的任何一项都无法聚焦，Enter/空格无法触发播放或切页，只能靠播放按钮播当前曲目；屏幕阅读器同样「看得见点不到」。
- **验证**:核验裁决 **CONFIRMED**。事实复核属实：曲库侧栏/歌曲行/艺术家/专辑全部 tabindex="-1"，全文唯一 tabindex="0" 在底部 5 个控制按钮，rowKey 方向键需焦点先落在行上而 -1 元素 Tab 不可达，无 host 监听与 autofocus，键盘用户确实完全进不了曲库内容；直接违反产品根 AGENTS.md 行 52-53 铁律（-1 不得绕 lint、roving 整组须有一个 tabindex="0"），且同仓库 photos 应用已按铁律实现，修复路径现成。但影响限于键盘/屏幕阅读器用户，鼠标与播放按钮兜底不受影响，无数据或安全后果，P2 与「特定条件触发、影响有限」匹配，值得写入报告。

#### 43. [P2] music 的「随机」与「重复」按钮是纯摆设，且 Repeat 显示关闭时曲库仍无限循环播放

- **域 / 类别**:web-apps-media / 正确性
- **位置**:`apps/web/src/app/apps/music/music.ts:436`
- **问题**:shuffle/repeat 两个信号只出现在菜单的 checked 和工具栏按钮的 aria-pressed 上，没有任何播放逻辑读取它们（grep 确认）。advance() 在歌曲播完时无条件 skip(1)，skip 按 (index+step+count)%count 回绕，因此曲库最后一首播完会自动回到第一首继续播，永不停止；Shuffle 开启时播放顺序也毫无变化。用户看到的两个开关全是误导。
- **代码证据**:

```
protected skip(step: number): void {
  if (this.fileName()) return;
  const count = this.songs().length;
  if (count) this.play((this.index() + step + count) % count);
}
...
private advance(): void {
  if (!this.synthPlaying() || this.starting || this.scrubPosition() !== null) return;
  const at = this.synth.position();
  if (at === null) return this.failAudio();
  this.nowPlaying.pos.set(at);
  if (at >= this.duration()) this.skip(1);
}
```

- **触发路径与后果**:用户打开「随机」期望顺序打乱，实际顺序完全不变；用户打开「重复」期望循环，行为与关闭时没有任何区别；用户关闭「重复」期望播完最后一首停止，实际 advance() 回绕到第一首继续播放，音乐永不停止。
- **验证**:核验裁决 **CONFIRMED**。shuffle/repeat 两个信号确无任何播放逻辑消费（仅菜单翻转布尔值），advance() 无条件回绕致音乐永不停止，属常见路径上的功能缺失与误导性 UI；但限于内置演示音乐应用，无数据损坏/崩溃/安全问题，P2 与影响相符，值得写入报告。

#### 44. [P2] 播客播放进度与倍速完全没有持久化，关闭窗口即归零

- **域 / 类别**:web-apps-media / 可靠性
- **位置**:`apps/web/src/app/apps/podcasts/podcasts-app.ts:52`
- **问题**:PodcastPlayback 是 PodcastsApp 的私有字段（每个窗口实例新建一份），position/rate 只存在内存信号里；窗口销毁时 onDestroy 调 player.clear()，进度与倍速全部丢弃，重开从 0:00、1× 开始。窗口隐藏/最小化也只 pause 不保存。同域对比：books 用 SystemPreference 持久化章节进度，music 至少用 NowPlaying 服务跨窗口保留运行时进度；播客两者都没有（且无任何 story 或代码注释说明这是有意为之）。
- **代码证据**:

```
protected readonly player = new PodcastPlayback();
...
constructor() {
  const menus = inject(DesktopMenus);
  this.win.setMenus(computed(() => menus.standard(this.win.appId)));
  effect(() => {
    if (this.win.hidden() || this.win.minimized()) untracked(() => this.player.pause());
  });
  inject(DestroyRef).onDestroy(() => this.player.clear());
}
```

- **触发路径与后果**:用户听一个 2 小时的单集到 1:30:00、倍速调到 2×，误点红绿灯关窗（隐藏/最小化只会暂停），重新打开播客应用后 position 归零、rate 回到 1×，收听进度永久丢失，必须从头听起。
- **验证**:核验裁决 **CONFIRMED**。事实复核无误（52 行逐窗口新建 PodcastPlayback，position/rate 纯内存 signal，关闭链路与 books/TV 持久化对比均属实）。后果是演示应用内收听进度与倍速丢失、可手动 seek 找回，无数据损坏或安全风险，达不到 P1「高危/重要缺陷」，但关窗即丢进度与同产品 books 持久化惯例相悖，属真实可用性缺陷，P2 定级相称，值得写入报告。

#### 45. [P2] preview 整文件读入内存且无任何大小上限，超大视频/PDF 可导致标签页 OOM

- **域 / 类别**:web-apps-media / 性能
- **位置**:`apps/web/src/app/apps/preview/preview.ts:559`
- **问题**:load() 用 fs.read 把整个文件读进一个 Uint8Array（打开面板 maxBytes 设为 Number.MAX_SAFE_INTEGER，即不限），视频路径还要 bytes.slice() 再复制一份拼 Blob，等于双倍内存；PDF 路径也是先整读再交 pdf.js（getDocument 内部又做一次 data.slice()）。同项目其他媒体入口都有上限：照片/语音备忘录 32MB（MAX_IMAGE_BYTES/MAX_AUDIO_BYTES）、文本 4MB、磁盘导入 256MB；preview 是唯一完全无上限的。
- **代码证据**:

```
try {
  const bytes = await this.fs.read(path);
  if (this.closed) return;
  if (extension === 'pdf') await this.loadPdf(bytes);
  else this.view.set(this.describe(extension, bytes));
} catch (error) {
  this.view.set({ kind: 'failed', reason: describeDiskError(error) });
}
...
if (mime.startsWith('video/')) {
  this.videoUrl = URL.createObjectURL(new Blob([bytes.slice()], { type: mime }));
  return { kind: 'video', url: this.videoUrl };
}
```

- **触发路径与后果**:用户在 Preview 里打开一个 4GB 的影片文件：fs.read 分配 4GB ArrayBuffer，describe 里 bytes.slice() 再复制 4GB，内存瞬时翻倍，页面卡死或被浏览器 OOM 杀掉；打开数百 MB 的 PDF 同样先整读进内存再交给 pdf.js。
- **验证**:核验裁决 **CONFIRMED**。事实属实且 P2 档位恰当：preview 确为唯一无上限媒体入口（图片仅靠 imageDataUrl 内部 32MB 抛错间接防护），整读加 slice/Blob 复制约 2~3 倍瞬时内存。但需修正影响描述——「4GB 影片」场景在现行产品不可达（唯一导入路径有 256MB 上限且无解压绕过），实际最坏约 256MB 文件、瞬时 ~768MB，属「用户主动打开大文件才触发、后果可恢复（标签页卡死/OOM、无数据损坏）」的一般缺陷，正合 P2 定义，建议写进报告并附对齐导入上限或流式播放的修复方向。

#### 46. [P2] Finder 粘贴多条目是链式 Promise：中途失败后剩余文件无法通过粘贴完成，复制模式重试还会产生重复副本

- **域 / 类别**:web-apps-mid / 正确性
- **位置**:`apps/web/src/app/apps/finder/finder.ts:618`
- **问题**:paste() 用 reduce 把条目串成一条 then 链，任何一条 copyTo/moveTo 失败（目标被别的标签页删掉、路径被保护、目标目录在源目录内等）都让整条链中断；cut 模式下剪贴板只在全部成功时清空，失败时保留全部条目。重试时已移动的条目报 ENOENT 再次中断链，排在后面的文件永远移不完；copy 模式重试则因 uniqueName 对已复制的条目生成「xxx 2」重复副本。错误 toast 只显示一条错误信息，不说明哪些条目成功、哪些失败。
- **代码证据**:

```
void snapshot.entries
      .reduce(
        (task, entry) =>
          task.then(() =>
            snapshot.mode === 'copy' ? this.fs.copyTo(entry.path, dir) : this.fs.moveTo(entry.path, dir)
          ),
        Promise.resolve<DiskPath | undefined>(undefined)
      )
      .then(
        path => {
          if (snapshot.mode === 'cut') this.clipboard.clear();
          if (path) this.selectPath(path);
        },
        (error: unknown) => this.toast.show(describeDiskError(error))
      );
```

- **触发路径与后果**:用户剪切 3 个文件（X,Y,Z）到 Downloads：X 成功移动后，另一个标签页删掉了 Y，moveTo(Y) 抛 ENOENT——Z 不再被移动，剪贴板仍保留 [X,Y,Z]。用户再按 ⌘V：X 已不存在，链再次在第一条中断，Z 依然留在原地，只能手动重新逐个剪切剩余文件。复制模式下重试则把 X、已成功复制的条目再复制一份（重名加序号），产生用户没要求的副本。
- **验证**:核验裁决 **CONFIRMED**。复核属实：paste() 的 reduce 链无逐条错误隔离，中段失败即部分成功；cut 模式剪贴板仅全成功才清空，重试必在首条已移动条目上 ENOENT 死锁（用户只能手动重选剩余文件），copy 模式重试经 unusedPath 静默产生「X 2」重复副本，且只有一条不含成败明细的 toast。虽无数据丢失、需特定条件触发（多条目且中段失败），但粘贴进自身子树、先删再贴、多选含卷根等均真实可复现，后果超出装饰性降级，维持 P2 并值得写入报告。

#### 47. [P2] Safari 关闭当前标签左侧的后台标签时，激活标签跳到错误位置

- **域 / 类别**:web-apps-mid / 正确性
- **位置**:`apps/web/src/app/apps/safari/safari.ts:328`
- **问题**:closeTab 移除任意下标标签后，把 current 原样 clamp 到新长度，没有对「被关标签在激活标签左侧」做 -1 修正。此时 current 保持数值不变，实际指向原激活标签右侧的下一项——用户正在看的页面被静默换成另一个标签的页面。safari-tabs.spec.ts 只覆盖 moveTab/setTabPinned 纯函数，closeTab 无任何单测或冒烟覆盖。
- **代码证据**:

```
protected closeTab(index = this.current()): void {
    const tabs = this.tabs();
    const tab = tabs[index];
    if (!tab || tab.pinned) return;
    if (tabs.length === 1) {
      this.wm.close(this.win.id);
      return;
    }
    this.closedTabs.update(list => [...list.slice(1 - CLOSED_LIMIT), { tab, at: index }]);
    this.tabs.set(tabs.filter((_, i) => i !== index));
    this.current.update(i => clamp(i, 0, this.tabs().length - 1));
    this.render();
  }
```

- **触发路径与后果**:标签 [A,B,C,D]，用户正在看 C（current=2），hover 到左侧后台标签 A 点它的 × 关闭。tabs 变为 [B,C,D]，current 仍为 2，指向 D——用户正在浏览的 C 被无声替换成 D（B/C 的后一页）。对比 terminal.ts 的 closeTabAt 用 Math.min(active, len-2) 处理了同类问题，此处没有。
- **验证**:核验裁决 **CONFIRMED**。关闭激活标签左侧的后台标签是浏览器类应用的常规操作，[A,B,C,D] 看 C 时关 A 会使 current 数值不变地指向 D，正在看的页面被静默替换为右侧标签的页面，属可稳定复现的交互逻辑错误；但无数据丢失、标签内容仍在、点击或 ⇧⌘T 即可恢复，影响有限且符合 P2「特定条件触发、影响有限」的定义，不达 P1 高危（无数据/安全后果），也高于 P3 的轻微瑕疵，且 terminal.ts closeTabAt 已有正确范式、修复成本低，值得写入报告。

#### 48. [P2] 文件夹视图按一次 Esc 同时关掉文件夹和整个启动台,与「先返回主网格」的设计不符

- **域 / 类别**:web-components / 正确性
- **位置**:`apps/web/src/app/components/overlays/launchpad.ts:399`
- **问题**:key() 在文件夹视图处理 Escape 后只 return,不 stopPropagation;同一事件继续冒泡到 desktop-page.ts 的 (document:keydown) 分发器,dismissOverlay() 见 launchpad 非 closed 就 closeLaunchpad(),一次 Esc 关两层。组件 TSDoc 写明「Esc 在文件夹视图里先返回,主视图里才关闭启动台」,实际行为是直接关闭。
- **代码证据**:

```
protected key(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    /* 文件夹视图里 Esc 先返回主网格，主网格里才关闭启动台。 */
    if (this.folderId()) {
      this.openFolder(null);
      return;
    }
    this.overlays.closeLaunchpad();
  }
```

- **触发路径与后果**:打开启动台→进入一个文件夹→焦点在搜索框按 Esc:先 openFolder(null) 回到主网格,随后同一个事件冒泡到 desktop-page 的 document:keydown,dismissOverlay() 命中 `overlays.launchpad() !== 'closed'` 调 closeLaunchpad(),启动台整体淡出关闭。用户本想只退回主网格,结果整个浮层被关掉(与 macOS 行为及组件注释不符)。对照:mission-control 的 Escape 处理调了 preventDefault 但同样不阻止冒泡,只是其 closePhase 幂等才未暴露;delete 对话框的 delKey 则正确用了 stopPropagation。
- **验证**:核验裁决 **CONFIRMED**。逐段复核属实：folderId 时 key() 只 openFolder(null)（phase 仍为 'open'）且不拦冒泡，同一 Escape 冒泡到 desktop-page 的 document:keydown → dismissOverlay() 命中 launchpad() !== 'closed' 调 closeLaunchpad()，一次 Esc 关两层，与组件 TSDoc（73 行）与行内注释的设计意图直接矛盾；唯一相关 e2e 只覆盖主网格 Esc。无数据损失、按一下即可重开，属特定路径（文件夹视图）的 UX 行为缺陷，P2 定级恰当，值得写进报告。

#### 49. [P2] 启动台保存布局时 FOLDERS_KEY 写失败被静默吞掉,文件夹组织会静默丢失且无任何提示

- **域 / 类别**:web-components / 可靠性
- **位置**:`apps/web/src/app/components/overlays/launchpad.ts:660`
- **问题**:save() 对 ORDER_KEY 写失败弹出 toast 告知用户,对 FOLDERS_KEY 写失败却 .catch(() => undefined) 完全静默;两次写入互相独立,顺序成功、文件夹失败时布局进入半持久化状态,重开时 reconcile 把文件夹标记丢掉,应用静默散回网格。违反仓库 AGENTS.md「删 fallback 暴露问题」哲学(此处 catch 空吞即为兜底)。
- **代码证据**:

```
private save(order: LaunchpadOrder, folders: LaunchpadFolders): void {
  this.preferences.set(ORDER_KEY, order).catch(() => this.toast.show('shell.toast.launchpadLayoutFailed'));
  this.preferences.set(FOLDERS_KEY, folders).catch(() => undefined);
}
```

- **触发路径与后果**:用户拖拽合成文件夹→setLayout 触发 save:ORDER_KEY 写入成功但 FOLDERS_KEY 写入失败(配额、存储故障)。用户无任何提示,继续使用;下次启动 restore() 读到带文件夹标记的 order 却读不到 folders,reconcileLaunchpad 丢弃悬空标记,所有文件夹里的应用静默回到网格,用户的组织工作丢失,且从未被告知。
- **验证**:核验裁决 **CONFIRMED**。事实与行号全部复核属实：save() 对 ORDER_KEY 失败弹 toast（659 行）而 FOLDERS_KEY 失败被静默吞掉（660 行），Preferences 每次 set 独立入队无重试，两次写入部分失败结构性可能；restore() 的 repaired 分支再 save 会把清洗后状态覆盖旧 folders，文件夹组织永久且静默丢失。触发需存储故障落在两次顺序写入之间或配额边界，属窄窗口，非常见路径（够不上 P1）；但后果是无声永久数据丢失且从不告知，且同仓库 dock-layout.ts:180 对同类布局写失败有 toast 既有约定，此处静默吞掉是相悖的疏漏、一行即可修复，定级 P2 恰当，值得写入报告。

#### 50. [P2] 通知中心的焦点陷阱/键盘行为零单测覆盖,陷阱漏出类缺陷无测试兜底

- **域 / 类别**:web-components / 测试质量
- **位置**:`apps/web/src/app/components/overlays/notification-centre.spec.ts:4`
- **问题**:域内唯一的通知中心 spec 只测 groupNotifications/swipedPast 两个纯函数;launchpad/spotlight/mission-control 甚至没有 spec。焦点进入浮层、Tab 循环、关闭回焦、清除条目后焦点去向、关闭中重开等 a11y 铁律路径全部依赖冒烟,而冒烟 a11y 组只覆盖搜索框路径,未覆盖「键盘激活的元素被移除」这类路径(本报告第 1/3/4 条缺陷所在)。
- **代码证据**:

```
import { describe, expect, it } from 'vitest';

import type { AppNotification, NotificationSource } from '../../services/app-notifications';
import { SWIPE_THRESHOLD_PX, groupNotifications, swipedPast } from './notification-centre-model';
```

- **触发路径与后果**:键盘用户在通知中心按 Enter 清除条目后 Tab 漏出浮层(本报告第 3 条)、或关闭动画中重开导致焦点不进入面板(第 4 条)——这类回归在单测里不会红,冒烟也未覆盖该交互序列,缺陷只能靠人工验收发现;AGENTS.md 的 TDD 铁律要求先写红测试再实现,焦点管理是 ADESK-US-108 的核心验收对象,却是测试盲区。
- **验证**:核验裁决 **CONFIRMED**。独立复核属实：spec 仅 3 个纯函数用例、共享 FocusTrap 指令全仓零 spec、a11y 冒烟 KEYS 无通知中心条目、shell 冒烟仅鼠标可见性检查，报告第 3/4 条真实缺陷（Tab 漏出、关闭中重开不聚焦）确无自动测试兜底。属测试覆盖缺口而非直接缺陷，且只影响键盘用户特定交互序列，P2 恰当；作为 ADESK-US-108 核心验收对象的兜底缺失，值得写入报告。

#### 51. [P2] 通知中心用键盘清除条目后聚焦按钮被移除,焦点落 body,Tab 漏出通知中心

- **域 / 类别**:web-components / 规范违反
- **位置**:`apps/web/src/app/components/overlays/notification-centre.ts:129`
- **问题**:与启动台同一缺陷类:Clear All 按钮和每条通知的 × 按钮都在点击处理里同步删除自身所在的 DOM(clearAll 清空 entries 使 .nc-head 整个消失;clear(id) 删除该行),键盘激活时聚焦元素被移除→焦点落 body→FocusTrap 收不到后续 Tab,焦点漏到面板下面的桌面。
- **代码证据**:

```
<button class="nc-clear" (click)="appNotes.clearAll()" data-nc-clear-all tabindex="0" type="button">
  {{ i18n.t('shell.notificationCentre.clearAll') }}
</button>
```

- **触发路径与后果**:通知中心打开、有通知条目:键盘用户 Tab 到 Clear All 按 Enter(或 Tab 到某条 × 按 Enter),entries 清空后 .nc-head 与所有 .note 行被 @if/@for 移除,被聚焦的按钮消失,焦点落 body;此后按 Tab 不再经过通知中心宿主,焦点直接进入其下方的桌面界面,通知中心仍开着但键盘再也回不到面板里。
- **验证**:核验裁决 **CONFIRMED**。事实复核全部成立：notification-centre.ts:129 的 Clear All（及 164 行 ×）在点击处理中同步清空 entries，被聚焦按钮随 @if/@for 移除致焦点落 body；FocusTrap 的 (keydown) 只绑在宿主元素（focus-trap.ts host 元数据），body 上的 Tab 不冒泡经过宿主，陷阱失效；通知中心打开时桌面层无 inert（desktop-shell 注释只列锁屏/睡眠等阻断界面），Tab 漏进桌面 UI。属特定条件（键盘用户、面板开且有条目）触发、影响有限的键盘可达性缺陷，无数据/崩溃风险，正合 P2 定义；且 FocusTrap 文档注释明言「焦点不得掉回 body」、launchpad.ts:493 已有显式还焦点的对照修法，是项目在意的 a11y 不变量，值得写进报告。

#### 52. [P2] 通知中心在关闭动画期间重开后,FocusTrap 的 released 粘滞:焦点不再进入面板、再次关闭不还焦点

- **域 / 类别**:web-components / 正确性
- **位置**:`apps/web/src/app/components/overlays/notification-centre.ts:229`
- **问题**:Overlays.openNotifications 允许 closing 期间重开(滑出动画 260ms 内再点时钟)。FocusTrap.released 置位后永不复位,focusInitial 只在构造后跑一次:重开时焦点不会被移入面板(Tab 陷阱形同虚设,焦点在菜单栏时钟上直接往后走),再次关闭时 release() 是 no-op,焦点不还给打开元素。
- **代码证据**:

```
let closing = false;
effect(() => {
  const phase = this.overlays.notifications();
  if (phase === 'closing') this.slide('out');
  else if (phase === 'open' && closing) this.slide('in');
  closing = phase === 'closing';
});
```

- **触发路径与后果**:点时钟打开通知中心(焦点按规则进入面板)→点时钟关闭,滑出动画中(260ms 内)再点时钟重开:组件实例未重建,FocusTrap 的 afterNextRender 焦点初始化不会再跑,released 已在首次关闭置位。此时焦点留在菜单栏时钟上,Tab 按菜单栏顺序直接走到面板后面的元素(陷阱只拦截从面板内冒泡的 keydown),「打开时焦点进入浮层、Tab 不漏到下面的桌面」两条铁律同时失效;再次关闭时 release() 因 released 短路,不再把焦点还给打开元素。
- **验证**:核验裁决 **CONFIRMED**。触发路径是需求明示的「点两次菜单栏时钟」交互（第二次点击落在 260ms 关闭动画内），违反「打开时焦点进入浮层、Tab 不漏到桌面」两条 a11y 铁律且 released 粘滞后再次关闭不还焦点，属实；但仅影响键盘/读屏的焦点管理、无数据或功能损坏，点面板内即可恢复，属特定条件触发、影响有限的一般缺陷，P2 定级恰当，值得写入评审报告。

#### 53. [P2] 电池方形小组件的无障碍名称承诺「打开电池设置」,实际打开设置默认分区 appearance

- **域 / 类别**:web-components / 正确性
- **位置**:`apps/web/src/app/components/widgets/notification-widgets.ts:104`
- **问题**:BatterySquareWidget 的 aria-label 用 'apps.settings.openBattery'('Open Battery settings'/'打开电池设置'),但 open() 调 launcher.activate('settings') 不带 section;AppLauncher.activate 没有 options 参数,设置应用读 win.options.section 取默认 'appearance'。名称与行为不符,键盘/读屏用户被引导到错误分区。
- **代码证据**:

```
protected open(): void {
  this.launcher.activate('settings');
}
```

- **触发路径与后果**:通知中心里键盘激活电池小组件(或读屏按其名称「打开电池设置」触发):Settings 窗口以默认 appearance 分区打开,用户落在「外观」而非「电池」。对照 StatusPanel.openSettings 走 wm.open('settings', { section }) 能带分区,此处的 activate('settings') 传不了 section,标签承诺无法兑现。
- **验证**:核验裁决 **CONFIRMED**。事实复核一致：activate('settings') 无 section 通道，新开窗口必落 appearance，与注释和 aria-label 承诺的「电池分区」不符——且不止读屏/键盘用户，鼠标点击同样落错分区。但后果仅是用户需在侧栏再点一次「电池」，无数据/崩溃/安全风险，属影响有限的常见路径功能缺陷，P2 定级合适；同仓 StatusPanel.openSettings 已示范 wm.open('settings', { section }) 的正确修法，值得入报告。

#### 54. [P2] 日历/天气/股市/提醒小组件只有 dblclick 打开应用,无任何键盘与读屏路径

- **域 / 类别**:web-components / 规范违反
- **位置**:`apps/web/src/app/components/widgets/widgets.ts:17`
- **问题**:四个小组件 host 只绑 '(dblclick)' 打开应用,没有 role、tabindex 或键盘处理,与同目录 notification-widgets.ts 里方形时钟/电池小组件(role="button"、tabindex="0"、Enter/空格)的模式不对称。违反产品 AGENTS.md「可点击的元素必须能用 Tab 键到、用 Enter/空格触发」与「名称与角色」规则:键盘用户与读屏完全感知不到这个交互。
- **代码证据**:

```
@Component({
  selector: 'app-calendar-widget',
  host: { class: 'wgt calw', '(dblclick)': "wm.open('calendar')" },
  template: `
```

- **触发路径与后果**:通知中心里,鼠标用户双击日历小组件能打开日历应用;键盘用户 Tab 经过时它不在 Tab 顺序里(无 tabindex),读屏只念出一段无角色文本,没有任何方式从这个小组件打开应用。Weather/Stocks/Reminders 三个小组件同样只有 dblclick。同一功能的方形时钟/电池小组件已实现 role=button+键盘,说明这是遗漏而非设计取舍。
- **验证**:核验裁决 **CONFIRMED**。四个小组件仅 dblclick 打开应用，无 role/tabindex/keydown/aria-label，直接违反 AGENTS.md 第 52/55 行无障碍铁律，且同目录时钟/电池小组件已实现按钮模式，属遗漏而非设计取舍；影响限于键盘/读屏用户（通知中心里无任何途径打开应用），无功能损坏或数据丢失，符合 P2「特定条件触发、影响有限」，维持 P2。

#### 55. [P2] 开机挂载与目录 push 把整盘文件体全量读入主线程内存，无任何上限或流式处理，大磁盘下内存尖峰可达磁盘总量

- **域 / 类别**:web-data-vm / 性能
- **位置**:`apps/web/src/app/vm/disk-vm-sync.ts:81`
- **问题**:readTree 递归读取目录下每个文件的全部字节（`contents: await store.read(path)`），attach() 开机时对全部四个卷根（Applications/Library/System/Users）整盘执行一次并整体 mount；pushPath 对目录也整目录 readTree。文件体存放在 storage 后端（OPFS），读取在主线程累积为 Uint8Array，内存峰值等于磁盘文件总量，且无 MAX 限制、无降级——用户导入大量照片/视频（Photos 导入、下载）后每次打开终端都会触发。
- **代码证据**:

```
async function readTree(store: DiskStore, dir: DiskPath, ignore: (name: string) => boolean): Promise<VmTree> {
  const tree: Record<string, VmTree[string]> = {};
  for (const entry of await store.list(dir)) {
    if (ignore(entry.name)) continue;
    const path = [...dir, entry.name];
    tree[entry.name] =
      entry.kind === 'directory' ?
        { directory: await readTree(store, path, ignore) }
      : { file: { contents: await store.read(path) } };
  }
  return tree;
}

  attach(): Promise<void> {
    return this.serial(async () => {
      for (const root of this.options.roots) await this.vm.remove(`/${root}`);
      await this.vm.mount(await this.disk.run(store => this.rootsTree(store)), '/');
```

- **触发路径与后果**:用户通过 Photos 导入或 Safari 下载数 GB 媒体（DesktopFile 行 + OPFS 文件体），此后每次打开终端：attach() 把整块 Macintosh HD（全部文件字节）一次性读进主线程内存再整体 mount 进 Vivari——内存峰值等于磁盘内容总量，低配设备上标签页卡死或 OOM 崩溃；桌面侧对含大量文件的目录做一次改动时，pushPath 的整目录 readTree 再次全量读入。同步引擎其余部分（pull 的 scan）都只读 stat，唯独挂载路径无上限读取内容。
- **验证**:核验裁决 **CONFIRMED**。机制与引用经复核全部属实：readTree 逐文件全量物化字节、attach() 对四个卷根整盘一次挂载、pushPath 整目录重读，任务闭包在标签页主线程串行执行，且无任何上限或降级。定级维持 P2：需先积累 GB 级媒体才触发（新装不受影响）、尖峰为瞬态可恢复、无数据损坏或安全问题，属于性能/可扩展性缺陷而非常见路径默认触发的 P1；但触发后每次打开终端都命中且后果是核心功能卡死或 OOM，产品又内置 Photos 导入等媒体场景，值得写进报告。

#### 56. [P2] 关机路径无超时等待进行中的终端命令：远端操作悬挂时 shutdown 永不完成，后续 acquire 全部挂起、终端的最后改动不落盘

- **域 / 类别**:web-data-vm / 可靠性
- **位置**:`apps/web/src/app/vm/virtual-machine.ts:282`
- **问题**:shutdown() 先 `await Promise.all([git.close(), defaults.close(), code.close()])`，而 TerminalCommandChannel.close() 会 `await this.pending`（含正在执行的命令）。链路上（TerminalGit.execute → shared → workspace.runTerminal → GithubConnection.remote 网络操作 / Orbit 应用调用）没有任何 timeout 或 abort。一旦某个 execute 永不落定，shutdown 永远卡在 close 阶段：机器不 teardown、最终 sync.pull() 不执行；同时 acquire() 里 `this.machine ??= this.stopping.then(() => this.boot())` 挂在同一个永不落定的 stopping 上，本页后续所有终端打开都永久等待。
- **代码证据**:

```
private async shutdown(pending: Promise<Machine>): Promise<void> {
    const machine = await pending.catch(() => null);
    if (!machine) return;
    clearInterval(machine.ticker);
    machine.subscription.unsubscribe();
    await Promise.all([machine.git.close(), machine.defaults.close(), machine.code.close()]);
    await machine.sync
      .pull()
      .catch((error: unknown) => this.toast.show(`Terminal sync failed: ${describeDiskError(error)}`));
    machine.vivari.teardown();
  }

// terminal-command.ts
  async close(): Promise<void> {
    this.channel.onmessage = null;
    await this.pending;
    this.channel.close();
  }
```

- **触发路径与后果**:用户在终端执行 `git push`/`git pull`（或任何落到 shared 分支的命令），远端连接悬挂（无超时兜底），随后关闭最后一个终端窗口：release() → shutdown() 卡在 `await Promise.all([...close()])`——ticker 已停、teardown 未执行、最后的 sync.pull() 没跑。之后页面上再打开终端，acquire() 链在 `this.stopping` 上永远不返回（页面重载前终端彻底不可用）；用户若重载页面，新 boot 的 attach 会以磁盘为准清掉卷目录，终端里尚未写回磁盘的改动全部丢失。
- **验证**:核验裁决 **CONFIRMED**。独立复核属实：shutdown 在 close 阶段等待 pending 命令，链路（shared → workspace.runTerminal → github-api 裸 fetch）无超时/abort，悬挂时 acquire 永久等待、重载后 attach 清卷丢约 3.3 秒内未落盘改动。触发需「网络真停摆 + 命令进行中关最后一个标签」的组合，概率中等偏低，后果限于页面会话（重载即恢复、无持久损坏），符合 P2「特定条件触发、影响有限」而非 P1「常见路径」，修复成本低，值得写入报告。

#### 57. [P2] 磁盘层错误消息硬编码英文且绕过 i18n，中文系统 toast 直接露出英文/原始 POSIX 文案

- **域 / 类别**:web-disk-i18n / 正确性
- **位置**:`apps/web/src/app/disk/disk-store.ts:44`
- **问题**:nameTaken、validateName、renameEntry 等磁盘层错误把完整英文句子（或默认的 'ENOENT: /path'）写死在 DiskError.message 里，目录里没有对应 key；finder 非 EEXIST 分支用 `toast.show(describeDiskError(error))` 原样展示。整桌其余文案（含 error.fileSystem.* 等）都已双语化，唯独这组错误在 zh 系统上显示英文。
- **代码证据**:

```
export const nameTaken = (path: DiskPath, existing: string): DiskError =>
  new DiskError(
    'EEXIST',
    path,
    `Another item named “${existing}” already exists in this folder (names are not case-sensitive).`
  );
// file-operations.ts validateName:
      'Enter a name of 1–255 characters without path separators or control characters.'
```

- **触发路径与后果**:zh 系统用户在内联改名时输入 'a/b'、超 255 字符或含控制字符的名字：renameWithConflict → validateName 抛 EACCES，finder.ts 的 catch 走 `this.toast.show(describeDiskError(error))`，toast 显示英文 'Enter a name of 1–255 characters without path separators or control characters.'；条目刚被其他标签页删除时改名则显示裸的 'ENOENT: /Users/stevejobs/Desktop/note.txt'。桌面其余文案（file-panel 的 invalidName、renameConflictMessage 等）都有 zh 翻译，同一场景因入口不同时而中文时而英文。
- **验证**:核验裁决 **CONFIRMED**。独立复核全部属实：validateName/nameTaken/requireDirectory 硬编码英文句、describeDiskError 原样透传 message、toast 对未登记字符串原样显示、i18n 目录无对应 zh key（messages-zh.ts 仅 13 个 error.fileSystem.* 键，均不匹配），而撞名 EEXIST 入口走有 zh 翻译的 renameConflictMessage 双语弹窗，同场景入口不对称确证，且违反 D-29「错误消息纳入双语交付、中文系统自动中文」的已验收决策；触发需特定输入（'a/b'/粘贴控制字符）或跨标签页并发删除，影响限于语言一致性 UX 缺陷、无数据丢失或崩溃，符合 P2「特定条件触发、影响有限」，修复成本低且用户可见，值得写入报告。

#### 58. [P2] ZIP 压缩先全量读入内存、4 GiB 上限检查形同虚设，大选择集可把标签页压到 OOM

- **域 / 类别**:web-disk-i18n / 性能
- **位置**:`apps/web/src/app/disk/zip.ts:154`
- **问题**:compressToZip 在 collect 阶段把每个文件的完整字节全部读进内存（entries 数组），4 GiB 格式上限检查在全部收集完之后才执行，且 build()/upload 还会再复制两遍；磁盘上累计数据可达 GB 级（多次 256 MiB 导入），压缩时峰值内存为总大小的 3 倍以上，没有任何事前上限。
- **代码证据**:

```
const entries: ZipEntry[] = [];
  for (const [index, path] of paths.entries()) await collect(store, path, roots[index], now(), entries);

  const contentBytes = entries.reduce((sum, entry) => sum + (entry.data?.byteLength ?? 0), 0);
  if (contentBytes > 0xffffffff) throw new Error('The selection is larger than a ZIP archive can hold (4 GiB).');
  if (entries.some(entry => encoder.encode(entry.name).byteLength > 0xffff))
    throw new Error('An item name is too long for a ZIP archive.');
```

- **触发路径与后果**:用户通过多次导入在磁盘里积累了 1–2 GiB 文件（导入有 MAX_IMPORT_BYTES=256 MiB 限制，压缩没有任何限制），在 Finder 选中一个大文件夹点「压缩」：collect 把全部文件字节读进 entries，build() 再拼一份完整副本，落盘 upload 又 data.slice() 一份，峰值内存数倍于选择集 → 渲染进程 OOM，标签页崩溃（Aw, Snap），用户丢失选择与操作；4 GiB 检查在内存已耗尽之后才执行，起不到保护作用。
- **验证**:核验裁决 **CONFIRMED**。触发需先在磁盘累积 GB 级数据（单次导入有 256 MiB 上限、压缩路径无任何事前限制）再压缩大选择集，属特定条件；后果是渲染进程 OOM 崩溃、丢失选择与未保存状态，但不损坏磁盘数据，符合 P2「特定条件触发、影响有限」，维持原档位。

#### 59. [P2] zh 目录 chunk 加载失败没有回退：zh 设备整体启动失败，非 zh 设备留下未处理 rejection

- **域 / 类别**:web-disk-i18n / 可靠性
- **位置**:`apps/web/src/app/i18n/desktop-i18n.ts:54`
- **问题**:DESKTOP_ZH_CATALOGS 的 import('./messages-zh') 一旦 reject：zh 设备上 desktop-bootstrap.ts:31/42 在 Promise.all 里 await warmDesktopZhCatalog()，整个 prepareDesktop 失败、桌面无法启动；非 zh 设备上 createDesktopI18n 里 `void DESKTOP_ZH_CATALOGS.then(...)` 无 catch，产生未处理 Promise rejection。与「zh 目录懒加载失败回退英文基线」的设计意图不符。
- **代码证据**:

```
export const DESKTOP_ZH_CATALOGS: Promise<readonly MessageCatalog[]> = import('./messages-zh').then(
  ({ DESKTOP_MESSAGES_ZH }) => [
    { locale: 'zh', namespace: DESKTOP_I18N_NAMESPACE, messages: DESKTOP_MESSAGES_ZH },
    { locale: 'zh-Hans', namespace: DESKTOP_I18N_NAMESPACE, messages: DESKTOP_MESSAGES_ZH }
  ]
);
// ...
  void DESKTOP_ZH_CATALOGS.then(catalogs => {
    for (const catalog of catalogs) i18n.registerCatalog(catalog);
  });
```

- **触发路径与后果**:zh-CN/zh-TW 设备首次加载（离线、service worker 缓存部分失效、或发布窗口期 chunk 缺失）时 messages-zh chunk 拉取失败：bootstrap 的 `Promise.all([tauriModule, zhCatalog, ...])` reject → 桌面完全白屏无法启动，而同网络的 en 设备正常启动——同一个资源失败，zh 用户直接失去整个桌面而非回退英文。非 zh 设备上同一失败则成为 unhandled rejection，控制台报错（会触发 verify-aiao-code「应用有控制台错误即判失败」的验收口径）。
- **验证**:核验裁决 **CONFIRMED**。复核属实：desktop-i18n.ts:54 的 `void DESKTOP_ZH_CATALOGS.then(...)` 无 catch，zh 设备上 desktop-bootstrap.ts:31/42 在 Promise.all 中 await 该 promise，chunk 拉取失败即 prepareDesktop reject、main.ts catch 置 failed 显示启动错误界面（桌面不可用但无数据丢失，非严格白屏）；非 zh 设备上同一模块级 import 在一切设备发起、void 链无 catch 且全 src 无 unhandledrejection 处理器。触发属特定条件（zh 设备首启离线/SW 缓存部分失效/发布窗口 chunk 404），非常见路径，故不到 P1；后果重但有启动错误界面兜底且英文桌面可用，也非 P3 的单纯降级——P2 与「概率低、后果重、影响有限」的实际影响相符。同文件 desktop-bootstrap.ts:20 `loadFinderApp().catch(() => undefined)` 证明 catch-忽略是既有约定、此为唯一例外，修复成本极低且后果不可忽略（zh 用户失去整个桌面），值得写入报告。

#### 60. [P2] commitChanges 为单条提交差异物化并逐字节比较两份完整文件树，readDiff/discardWorking 同样物化整个暂存 index

- **域 / 类别**:web-git-services / 性能
- **位置**:`apps/web/src/app/services/git/git-runtime.ts:658`
- **问题**:commitChanges 对每个提交都完整展开提交与父提交的文件树（readCommitFiles 逐对象 readLooseObject：每文件一次 DecompressionStream+zlib 解压+全量拷贝），再逐字节比较；readDiff（line 468 readIndexFiles）与 discardWorking（line 494）为取一个文件的字节先物化整个暂存 index 的全部 blob。在接近上限的仓库（2000 文件/20MB）上逐条浏览提交历史，代价是 O(仓库大小×提交数)，每次打开提交详情都要解压两份完整树，延迟可达秒级。
- **代码证据**:

```
const current = await this.readCommitFiles(context, resolvedOid);
      const previous = parents[0] ? await this.readCommitFiles(context, parents[0]) : [];
      const currentByPath = new Map(current.map(file => [file.path, file.bytes]));
      const previousByPath = new Map(previous.map(file => [file.path, file.bytes]));
      const paths = [...new Set([...currentByPath.keys(), ...previousByPath.keys()])].sort();
      return paths.flatMap(path => {
        const base = previousByPath.get(path);
        const modified = currentByPath.get(path);
        if (base && modified && sameFileBytes(base, modified)) return [];
```

- **触发路径与后果**:在 2000 文件、接近 20MB 上限的仓库中浏览历史页：每查看一个提交，commitChanges 在 worker 里解压提交与父提交两份完整树（约 4000 次独立 DecompressionStream 管道与字节比较），readDiff/discardWorking 再各物化一次完整 index；逐条查看提交时总开销随提交数线性放大，单次操作数百毫秒至数秒，历史页与暂存差异界面明显卡顿（GitHub 应用的主干交互）。
- **验证**:核验裁决 **CONFIRMED**。机制与真实路径复核均成立：commitChanges 每次选中提交经 readCommitFiles 串行解压提交与父提交两棵树的全部 blob 且无 oid 预过滤、无对象缓存，readDiff/discardWorking 为取单个文件物化整个 index；在受支持的 2000 文件/20MB 上限仓库中单次操作数百毫秒至秒级，属主干交互的有界性能缺陷且有明显低成本优化（先比树条目 oid、按 index 条目 oid 单读 blob）；无正确性/数据风险、worker 保 UI 不冻结，定级 P2 恰当，行号 658 为双树物化调用点、准确无需修正。

#### 61. [P2] GitHub API 的 ETag 响应缓存无上限、无淘汰，长会话内无界增长

- **域 / 类别**:web-git-services / 性能
- **位置**:`apps/web/src/app/services/github/github-api.ts:189`
- **问题**:cache Map 以 token 指纹+URL 为键缓存每个带 ETag 的可缓存 GET 响应，只有 clearCache()（切换账号/会话变化时）才清空，没有条目数或字节数上限。getTreeFiles 按树 sha、getFileContents 按 path+ref、getBlobContents 按 blob sha 永久累积——一个 2000 文件的树响应可达数 MB，长时间浏览/同步多个仓库后缓存可积累数千个完整 JSON 副本，内存无界增长。
- **代码证据**:

```
const cache = new Map<string, { etag: string; json: unknown }>();
  let quotaState: GitHubQuota = { remaining: null, limit: null, resetAt: null };

  function trackQuota(response: Response): void {
    const remaining = response.headers.get('x-ratelimit-remaining');
    const limit = response.headers.get('x-ratelimit-limit');
    const reset = response.headers.get('x-ratelimit-reset');
    quotaState = {
      remaining: remaining === null ? quotaState.remaining : Number(remaining),
      limit: limit === null ? quotaState.limit : Number(limit),
      resetAt: reset === null ? quotaState.resetAt : Number(reset)
    };
  }
```

- **触发路径与后果**:长会话内持续浏览多个仓库的文件树与文件内容：每个不同 sha/ref 组合的响应都永久写入 cache（含完整 JSON 副本），唯一的清理时机是会话切换时的 clearCache；数小时后桌面应用内存持续攀升，树响应体积大时尤为明显（每份可达数 MB），最终影响整体流畅度甚至触发浏览器内存压力回收。
- **验证**:核验裁决 **CONFIRMED**。无上限 Map 属实且位于真实执行路径（每次导入/同步经 readFiles→getBlobContents 逐 blob 缓存 base64 全文、每 commit 树 sha 新增条目，clearCache 仅账户切换时触发），但后果仅为长会话下的渐进内存增长（单次导入受 totalBytes=20MB 限制约增 27MB，无功能性错误或数据丢失），属特定条件触发、影响有限的一般缺陷，P2 恰当；修复成本低（条目数/字节上限或 LRU 淘汰），值得写入报告。

#### 62. [P2] 超大 diff 全量渲染到 DOM 且无虚拟化：2 MiB 级文件的差异会冻住主线程

- **域 / 类别**:web-github-app / 性能
- **位置**:`apps/web/src/app/apps/github/github.html:859`
- **问题**:工作区与历史差异视图把 diffLines 产生的每一行都用 @for 直接渲染成 .gh-diff-line 网格行（每行约 8 个节点），没有虚拟滚动也没有行数上限。GIT_WORKBENCH_LIMITS.fileBytes 允许单文件到 2 MiB（约 10 万行，大型 pnpm-lock.yaml、生成文件即此规模），打开这类文件的差异会一次创建数十万 DOM 节点，主线程冻结数秒、内存暴涨，标签页可能崩溃。Myers 计算本身有 DIFF_EDIT_LIMIT=1000 保护（github-diff.ts），渲染层没有对应保护。
- **代码证据**:

```
@for (hunk of diffHunks(); track $index) {
  <div class="gh-diff-hunk">{{ hunk.label }}</div>
  @for (line of hunk.lines; track $index) {
    <div class="gh-diff-line" [class.gh-diff-line-same]="line.same">
      <div class="gh-diff-side gh-diff-side-old" [class.gh-diff-side-delete]="!line.same && line.oldText !== null">
        <span class="gh-diff-number">{{ line.oldNumber ?? '' }}</span>
        <span class="gh-diff-sign">…</span>
        <code>{{ line.oldText ?? '' }}</code>
      </div>
      <div class="gh-diff-side gh-diff-side-new" …>…</div>
    </div>
  }
}
```

- **触发路径与后果**:用户克隆或导入一个含 1.5 MiB、约 6 万行 lockfile（如大型 monorepo 的 pnpm-lock.yaml）的仓库，在 History 页选中触及该文件的提交、或在 changes 页点开该文件的差异：diffLines 返回约 6 万行，Angular 一次性插入约 50 万 DOM 节点，标签页数秒无响应、内存占用数百 MB，低配机器上可能直接崩溃。输入规模完全在 GIT_WORKBENCH_LIMITS.fileBytes=2 MiB 的允许范围内，属受支持输入。
- **验证**:核验裁决 **CONFIRMED**。定级与影响相符：触发需「接近 2 MiB 上限的大文件 + 全量改动（导入初始提交/整文件重写/删除）」两个条件同时成立，常规小改动因 diffHunksOf 只渲染 ±3 行上下文不受影响；后果为受支持输入下的秒级主线程冻结与内存暴涨（最坏渲染进程崩溃），无数据丢失与安全风险，属「特定条件触发、影响有限」的 P2 而非 P1。且 github-diff.ts 的 DIFF_EDIT_LIMIT 注释表明作者已知 2 MiB 整文件重写会冻住主线程、只防了计算端而渲染端无对应保护，decisions.md 无虚拟化/渲染上限决策，非既有决策；触发路径在导入仓库这一核心流程中仅一次点击（selectCommit 自动选中首文件），属实且值得报告。

#### 63. [P2] 工具栏/列表按钮大多未显式写 tabindex="0"，Safari(macOS) 默认 Tab 会跳过整个应用

- **域 / 类别**:web-github-app / 规范违反
- **位置**:`apps/web/src/app/apps/github/github.html:30`
- **问题**:产品 AGENTS.md 的 a11y 约定（ADESK-US-108）要求可点击元素显式写 tabindex="0"（WebKit 在 macOS 默认设置下 Tab 只停带显式 tabindex 的元素和输入框，原生按钮也不例外）。github.html 共 83 个 <button>，只有 19 个写了 tabindex="0"，仓库/分支触发器、同步按钮、标签页、文件行、提交按钮等核心控件全部缺失，且没有全局指令兜底。
- **代码证据**:

```
<button
  class="gd-toolbar-select gh-repository-trigger"
  [attr.aria-expanded]="repositoryMenuOpen() && !localRepositoryOpen()"
  (click)="toggleRepositoryMenu()"
  aria-haspopup="menu"
  data-github-repository-menu
  type="button"
>
（同样缺失的有同步按钮 gh-sync-button、gd-tab 标签页、gh-file-select 文件行、gh-commit-button 提交按钮等 60 余处）
```

- **触发路径与后果**:用户在 macOS Safari 默认键盘设置下打开 GitHub 工作台按 Tab：焦点只停在少数写了 tabindex 的元素与输入框上，仓库选择、分支切换、同步、提交、文件列表全部跳不过去，正是 AGENTS.md 明令防止的「看得见点不到」。CI 的 Chromium 冒烟（D-19 只验收 Chrome）测不出该问题，WebKit 冒烟只是不进 CI 的可选诊断。
- **验证**:核验裁决 **CONFIRMED**。独立抽核与第一轮核验一致：83 个按钮仅 19 处 tabindex="0"，仓库/分支触发器、同步、标签页、文件行、提交按钮等核心控件均缺失，与 aiao-desktop/AGENTS.md:52（ADESK-US-108）的 WebKit 铁律直接相悖，且无全局兜底。触发条件限定在「macOS WebKit 默认 Tab 行为 + 键盘操作」这一特定组合（鼠标与 Chromium 路径不受影响，无数据丢失/崩溃/安全风险），未达 P1「常见路径可触发」，维持 P2；但属产品明文 a11y 铁律的系统性违反、整应用键盘路径不可达且 D-19 下 CI 不可见，必须写入评审报告。

#### 64. [P2] 仓库/分支/工作树菜单打开时无 FocusTrap，Tab 会漏到菜单后面的工具栏

- **域 / 类别**:web-github-app / 规范违反
- **位置**:`apps/web/src/app/apps/github/github.html:55`
- **问题**:三个工具栏弹出菜单（gh-repository-menu / gh-branch-menu / gh-worktree-menu，role="dialog"）打开时只把焦点移到过滤输入框（github.ts 的 afterRenderEffect），没有 FocusTrap 指令，也没有对背景加 inert（[inert] 只挂在 repositoryModalOpen 的模态上）。Tab 越过菜单最后一项后会落到被半透明遮罩盖住的工具栏按钮（分支触发器、同步按钮等）上，菜单仍保持打开，按 Enter 会激活看不见的控件。
- **代码证据**:

```
<div
  class="gd-menu gh-repository-menu"
  [attr.aria-label]="i18n.t('apps.github.repositoryList')"
  data-github-repository-menu-popup
  role="dialog"
>
（github.ts 中仅有 afterRenderEffect 把焦点移入过滤输入框；无 FocusTrap；gh-branch-menu、gh-worktree-menu 同样）
```

- **触发路径与后果**:键盘用户在任一浏览器打开分支菜单，从过滤输入框连续 Tab 到菜单末尾后再按 Tab，焦点落到遮罩后面的分支触发器或同步按钮上（菜单仍开着），按 Enter 触发用户看不见的控件（如发起 fetch）或焦点完全脱离菜单；违反 AGENTS.md「浮层打开时焦点进入浮层、Tab 不漏到下面的桌面、关闭时焦点回到打开它的元素」的 FocusTrap 约定。
- **验证**:核验裁决 **CONFIRMED**。复核属实：三个工具栏菜单（role="dialog"/"menu"）确无 FocusTrap、无 blur/Tab 处理，Tab 越过菜单末尾会落到工具栏上仍可见的控件（遮罩只从工具栏下方开始，github.scss 546-554），菜单保持打开，违反 aiao-desktop/AGENTS.md 前端可访问性约定中「浮层打开时 Tab 不漏到下面」的明文规则；属特定条件（键盘用户 Tab 到菜单末尾）可稳定复现的一般缺陷，影响限于焦点逸出与误触发可见控件（如 fetch），无数据丢失，P2 定级与实际影响匹配，维持原档。

#### 65. [P2] 隐藏的 legacy 分支 select 留在无障碍树且 tabindex="-1" 无注释说明

- **域 / 类别**:web-github-app / 规范违反
- **位置**:`apps/web/src/app/apps/github/github.html:264`
- **问题**:.gh-legacy-branch-select（data-github-branch-select，供 e2e 用 selectOption 驱动 checkout）只用 position:absolute + 1px + clip 隐藏，display 不是 none、也没有 aria-hidden，仍暴露在无障碍树中；其 tabindex="-1" 不属于 AGENTS.md 允许的三种正当用途（脚本聚焦容器 / roving tabindex / aria-activedescendant 管理项），且旁边没有写任何说明。屏幕阅读器在工具栏会读到一份与可见分支菜单重复的「当前分支」下拉，操作它还会真的切换分支。
- **代码证据**:

```
<select
  class="gh-legacy-branch-select"
  [attr.aria-label]="i18n.t('apps.github.currentBranch')"
  [value]="currentBranch()"
  (change)="checkoutFromEvent($event)"
  data-github-branch-select
  tabindex="-1"
>
（scss：position:absolute; width:1px; height:1px; clip: rect(0 0 0 0) —— 视觉隐藏但仍在 a11y 树；e2e 依赖该元素 selectOption）
```

- **触发路径与后果**:VoiceOver 用户在工具栏区域浏览时遭遇一个不可见却可操作的「当前分支」下拉，其选项与可见的分支菜单重复；若在该控件上切换选项会触发真实 checkout，界面在用户看不见的控件上发生了分支切换。AGENTS.md 明确禁止用 tabindex="-1" 绕 lint，并要求三种正当用途在旁边写明理由，此处均不满足。
- **验证**:核验裁决 **CONFIRMED**。P2 恰当：tabindex="-1" 使其不在 Tab 顺序中，影响面限于屏幕阅读器浏览模式用户，且 checkout 可逆、无数据丢失或安全风险，符合「特定条件触发、影响有限」。但后果真实——屏幕阅读器在工具栏读到与可见分支菜单重复且 aria-label 相同的「当前分支」combobox，操作它会真的触发 checkout；同时明确违反 aiao-desktop/AGENTS.md 第 53 行「不要用 tabindex="-1" 绕 lint，三种正当用途须在旁边写明理由」的铁律（此处三种皆不沾且无注释）。项目对 a11y 有明确规范，修复成本极低（aria-hidden 或 display:none 加注释），值得写入评审报告。

#### 66. [P2] OverlayBindings 的注销函数按 projectId 注销，过期闭包会误杀仍在使用的更新绑定

- **域 / 类别**:web-services-b / 正确性
- **位置**:`apps/web/src/app/services/overlay-bindings.ts:60`
- **问题**:bind() 返回 `() => this.unbind(input.projectId)`，而 unbind 按 projectId 注销「当前」句柄而非创建时的句柄。当同一项目被重复绑定时（bind 会先 unbind 再注册新句柄），旧窗口关闭时执行它捕获的 stop，会清掉另一个仍打开窗口刚注册的句柄：定时器被 clearInterval、绑定条目被撤下，而存活窗口因 key 未变不会重新绑定，其 Aiao Code 宿主票据永久失效。
- **代码证据**:

```
bind(input: OverlayBindingInput): () => void {
    this.unbind(input.projectId);
    const handle: OverlayHandle = {
      input,
      timer: setInterval(() => this.renew(handle), RENEW_INTERVAL_MS),
      pending: false
    };
    this.handles.set(input.projectId, handle);
    this.renew(handle);
    return () => this.unbind(input.projectId);
  }

  /** 取消绑定并从 Aiao Code 侧撤下。 */
  unbind(projectId: string): void {
    const handle = this.handles.get(projectId);
    if (!handle) return;
    clearInterval(handle.timer);
    this.handles.delete(projectId);
    this.entries.update(rows => rows.filter(binding => binding.projectId !== projectId));
  }
```

- **触发路径与后果**:CodingSession 是环境级单例（coding-session.ts 注释「会话是环境级单例」），多个 Aiao Code 窗口共享同一配对项目。窗口 A（从 Dock 打开，无 projectId）与窗口 B（从 Finder 打开项目 P）并存：两者的 updateOverlayBinding 都经 matchingProjects() 用共享 chat 会话算出同一个 projectId P，后绑定的 B 的 bind() 会先 unbind 掉 A 的句柄并注册新句柄（两窗口 key = [projectId, connectionId] 相同，但各自的 overlayBinding 字段独立，都会执行 bind）。随后关闭窗口 A → coding.ts 的 destroyRef.onDestroy → stopOverlayBinding → 执行 A 捕获的 stop → unbind(P) → 清掉 B 的 interval 并从 entries 撤下绑定。B 仍打开且配对有效，但 updateOverlayBinding 因 `key === this.overlayBinding?.key` 提前返回不再重绑，Aiao Code 工作台的宿主页票据停止换发、绑定丢失，直到配对关系变化才恢复。
- **验证**:核验裁决 **CONFIRMED**。代码与行号全部复核属实：stop 闭包只捕获 projectId、unbind 无句柄身份校验（同文件 renew 第 82 行有 `!== handle` 守卫，作者只漏了 stop 路径），coding.ts:1125 同 key 提前返回使存活窗口无法自愈。触发需双窗口同项目同连接、双方都跑 live 同步且旧绑定者后关闭，属特定条件；后果限于票据换发静默停止、配对变化即恢复，无数据丢失或安全问题，P2「特定条件触发或影响有限」定级准确。多窗口是代码明确支持的场景（coding.ts:371 注释、会话恢复）且修复成本极低，值得写入报告。

#### 67. [P2] WallpaperService 过期票加载完成的 blob URL 永不释放，每次快速切换泄漏一张全尺寸壁纸

- **域 / 类别**:web-services-c / 性能
- **位置**:`apps/web/src/app/services/wallpaper.ts:59`
- **问题**:`load()` 里 `URL.createObjectURL(blob)` 建出的地址，只有当图层真正入列并走 `discard()` 才会 revoke（代码注释也写明「避免切换壁纸慢慢堆积内存」）。但过期票的完成路径漏掉了：Image 解码完成后 `ok` 闭包因 `ticket !== this.gen` 直接 return（第 59 行），缩略图路径的 `paint` 因票过期在入列前 return（第 90 行）——这两个提前返回都不 revoke 已经创建好的 blob 地址。fetch 之后才中止的请求（abort 停不掉 Image 解码）必然走这条路。测试只断言了「过期加载不会覆盖新选择」（wallpaper.spec.ts:312-321），没有断言 revoke，属覆盖缺口。
- **代码证据**:

```
this.load(
      info.url,
      image => {
        done = true;
        if (ticket !== this.gen) return;   // 过期票：blob 地址已建好，直接丢弃，无人 revoke
        this.sampleInk(image);
        this.paint(ticket, key, image.currentSrc, true);
      },
      ...

.then(blob => {
        if (controller.signal.aborted) return;
        const address = URL.createObjectURL(blob);
        const image = new Image();
        image.decoding = 'async';
        image.onerror = fail;
        image.onload = () => {
          const ready = () => ok(image);   // 中止后解码仍会完成，走到上面的过期 return
          void image.decode().then(ready, ready);
        };
        image.src = address;
      })
```

- **触发路径与后果**:用户在系统设置里连续快速切换壁纸（如浏览 Tahoe→Night→Forest 预览）：上一张的全尺寸图 fetch 已完成、解码进行中时被 `set()` 中止并换票；解码完成后 `ok`/`paint` 因票过期直接返回，该张壁纸的 blob URL（全尺寸 webp，通常数 MB）既不在图层里、也不被 revoke，整个页面存活期内内存只增不减。反复切换预览即可复现，每次泄漏一张图的完整字节。
- **验证**:核验裁决 **CONFIRMED**。泄漏路径经逐行复核属实：过期票完成路径（第 59、90 行）返回时 blob 地址未入任何图层、全服务无 revoke 可达，与第 116 行注释「避免切换壁纸慢慢堆积内存」的设计意图直接相悖，且修复仅需在过期路径补 revoke，属真实缺陷。但触发需「上一张 fetch 已完成、解码未完成时换票」的特定时序窗口，后果仅为内存累积（重载页面即回收，无数据损坏或崩溃），符合 P2「特定条件触发、影响有限」，档位与行号均无需修正。

#### 68. [P2] boot=0 / noboot 跳过启动壳时启动失败只剩黑屏，无任何错误界面

- **域 / 类别**:web-shared-bootstrap / 可靠性
- **位置**:`apps/web/src/main.ts:43`
- **问题**:以 ?boot=0 或 #noboot 进入时 index.html 的内联脚本在解析期移除 #boot-splash，main.ts 因此不引导 StartupShell（startup 为 undefined）。此路径下若 prepareDesktop/mountDesktop 抛错，catch 里的 failed.set(true) 没有任何消费者（STARTUP_ERROR 只注给启动壳），app-root 的 inert 属性也永远不会被移除（removeAttribute 只在成功路径执行），页面只剩 html/body 的 #000 背景——纯黑屏、无错误提示、无重试入口。native 构建还有 #native-startup-problem 兜底，web 构建则完全没有。
- **代码证据**:

```
} catch (error) {
  failed.set(true);
  if (native) window.dispatchEvent(new Event('aiao-native-startup-failed'));
  console.error(error);
}
// index.html:124-126（解析期移除闪屏，使 startup === undefined）
if (new URLSearchParams(location.search).get('boot') === '0' || /\bnoboot\b/.test(location.hash)) {
  document.getElementById('boot-splash').remove();
}
```

- **触发路径与后果**:用户从带 boot=0 的入口（跳过登录的开机方式）打开桌面，此时浏览器 SQLite 初始化失败（如 wasm 下载失败、OPFS 被拒）：主应用挂掉、启动壳不存在、app-root 保持 inert，用户面对全黑页面，唯一信息是开发者控制台里的错误日志。
- **验证**:核验裁决 **CONFIRMED**。触发需两个条件同时成立：boot=0/noboot 入口（真实但非默认路径，用于验收与跳过登录）+ 加载期 CSS/JS chunk 拉取失败（windowStylesheet 的 link.onerror reject 传入 prepareDesktop 的 Promise.all，已实证），失败后黑屏但手动刷新即可恢复、无数据丢失，符合 P2「特定条件触发、影响有限」；该 web 缺口未被 e2e 覆盖（反而断言 web 下兜底隐藏）、也无 decisions.md 接受记录，值得写入报告。发现的示例有误——SQLite 初始化失败不会进此 catch（desktop-bootstrap.ts:40-41 已吞掉拒绝、数据库损坏走应用内问题界面），但 CSS/JS 拉取失败等真实触发路径成立，不影响定级。

#### 69. [P2] styles.scss 末尾 .store-progress 是死代码，且嵌套写法编译成错误的选择器

- **域 / 类别**:web-shared-bootstrap / 可维护性
- **位置**:`apps/web/src/styles.scss:7566`
- **问题**:注释声称该块服务于「app-store.html busy 时渲染」的安装进度条，但全仓（app-store.ts / app-store.html / app-store-detail.html）不存在任何 busy/progress 状态，也没有任何元素使用 store-progress / store-progress-fill 这两个类——整块是无消费者的死代码。更糟的是写法本身是错的：在 .store-progress, .store-progress-fill 选择器列表里再嵌套同名类且不带 &，Sass 编译成后代选择器 .store-progress .store-progress / .store-progress-fill .store-progress-fill，将来按注释接上模板时，轨道的 height/background 规则对 .store-progress 元素根本不生效，进度条会渲染成不可见。
- **代码证据**:

```
/* [impl:apps-b2] App Store 安装中的不确定进度条（app-store.html busy 时渲染，keyframes 必须进全局 styles.scss） */
.store-progress,
.store-progress-fill {
  .store-progress {
    height: 4px;
    border-radius: 2px;
    background: var(--win-2);
    overflow: hidden;
  }
```

- **触发路径与后果**:后续实现 App Store 安装进度时，开发者按该注释在模板里渲染 <div class="store-progress"><div class="store-progress-fill"></div></div>：外层轨道的样式规则只匹配后代结构（.store-progress .store-progress），轨道没有高度与背景，进度条不可见，且这一缺陷只有到人工验收时才暴露。
- **验证**:核验裁决 **CONFIRMED**。事实复核一致：块为无消费者死代码，但嵌套不带 & 必编译为后代选择器，注释又明示「app-store.html busy 时渲染」的接线场景，将来按注释实现必然得到不可见进度条——符合 P2「特定条件触发、影响有限」而非可忽略；修复成本极低（删除整块或改写为 & 前缀），值得报告。

### P3 — 轻微(6 条)

#### 70. [P3] image-thumbnails.mjs 的 OPFS 缓存复用负向对照只拦截 createImageBitmap 一条解码路径，绕过该路径的缓存回归假绿

- **域 / 类别**:e2e-groups-2 / 测试质量
- **位置**:`apps/e2e/src/groups/image-thumbnails.mjs:112`
- **问题**:reusesOpfsAfterReload 用 addInitScript 把 window.createImageBitmap 替换为「当 source 是 Blob 且 type 是 image/png 且 size 精确等于原图字节数时 reject」的版本，以此作为负向对照证明缩略图来自 OPFS 缓存而非重新解码原图。但拦截面只有这一种入口：如果实现改为经 <img src>（HTMLImageElement + canvas drawImage）、ImageData、Fetch Response、或对原图做了任何前置处理（重编码/裁剪导致 size 变化）来生成缩略图，patch 完全不命中，缩略图照常出现，naturalWidth 断言通过——缓存被绕过、每次都重新解码原图的性能回归无法被发现。
- **代码证据**:

```
await page.addInitScript(size => {
  const decode = window.createImageBitmap.bind(window);
  window.createImageBitmap = (source, ...options) => {
    if (source instanceof Blob && source.type === 'image/png' && source.size === size) {
      return Promise.reject(new Error('Original image decoding is disabled for the cache check.'));
    }
    return decode(source, ...options);
  };
}, original.buffer.length);
await session.reloadDesktop(page, { finder: false });
await expect(thumbnail).toHaveAttribute('src', src);
await expect(thumbnail).toHaveJSProperty('naturalWidth', 512);
result.reusesOpfsAfterReload = true;
```

- **触发路径与后果**:实现回归：缩略图管线被重构为「读 OPFS 原图 → 经 <img> 或 fetch().blob() 后经 createImageBitmap 之外的方式解码 → 重新生成缩略图」（例如改用 OffscreenCanvas 的 ImageDecoder、或把 Blob 先转 ArrayBuffer 再 decode）。刷新桌面后：patch 不拦截任何调用，缩略图正常渲染，src 与 naturalWidth 断言全部通过，reusesOpfsAfterReload 为 true——而实际行为是每次启动都重新解码全部原图，OPFS 缓存（Library/Caches/Thumbnails）被完全架空，启动性能退化在冒烟里零信号。
- **验证**:核验裁决 **PLAUSIBLE**。机制描述已亲核属实：补丁（112–124 行）仅拦截 createImageBitmap 且带三重前置条件，image-thumbnail.ts:7 是当前唯一解码路径，storage.service.ts read 把 Blob type 归一化为元数据 MIME 使负向对照今日真实命中，缓存单测在服务层与解码路径解耦提供兜底；但触发需先发生未规划的解码路径重构且同时出现绕过服务层单测的缓存回归，属条件性未来场景、无现时缺陷，后果仅为启动性能信号缺失而非正确性/数据问题，按定级标准从 P2 降为 P3，作为 AC11 唯一全栈守卫的健壮性提醒保留。

#### 71. [P3] benchmark-smoke：子进程 stdout 出现非 JSON 行时，close 回调里的 JSON.parse 裸抛使基准进程崩溃、样本与结论全丢

- **域 / 类别**:e2e-infra / 可靠性
- **位置**:`apps/e2e/src/benchmark-smoke.mjs:112`
- **问题**:对子进程 stdout 的解析在 child 的 close 事件回调里执行：取最后一行以 `{` 开头的行直接 JSON.parse。smoke.mjs 的 stdout 契约是「一行 JSON」，但任何检查组（或未来 smoke 输出格式变化）往 stdout 打出以 `{` 开头的非 JSON 行（如调试 console.log 残留）时，findLast 选中该行，JSON.parse 抛 SyntaxError；close 回调里的异常是未捕获异常，整个基准进程裸崩——当轮样本不进入 report.samples，medians/ratio/withinTenPercent 结论不产出，退出原因是一条 parse 栈而不是设计好的「样本未通过，保留诊断并停止比较」。
- **代码证据**:

```
child.once('error', reject);
child.once('close', code => {
  const seconds = (performance.now() - started) / 1_000;
  const json = stdout
    .trim()
    .split('\n')
    .findLast(line => line.startsWith('{'));
  const result = json ? JSON.parse(json) : {};
  const keys = compareKeys(baselineKeys, flattenKeys(result));
  const failed = failedChecks(result);
  const sample = {
    kind,
    round,
    seconds,
    exitCode: code,
    missing: keys.missing,
    extra: keys.extra,
    failed,
    stderr,
    result
  };
```

- **触发路径与后果**:某个检查组的代码遗留了一句 console.log（对象或模板字符串以 `{` 开头）被合入，或 smoke 的 stdout 输出格式在后续演进中多出诊断行；benchmark-smoke 跑该组时 findLast 选中非 JSON 行，JSON.parse 在事件回调抛 SyntaxError，未捕获异常终止进程：本轮 6 个样本中已完成的部分留在 output 报告文件里，但 medians、ratio、withinTenPercent 检查项不产出，脚本也不以诊断文本（「样本未通过」）退出，排障者面对的是 parse 栈而非基准数据。
- **验证**:核验裁决 **CONFIRMED**。机制属实（close 回调内 JSON.parse 无防护，异常未捕获即崩进程、当轮样本丢失），但当前无任何可触发的代码路径：smoke.mjs 正常运行的 stdout 唯一以 `{` 开头的行就是那行 JSON（31/35 行仅 --help/--list，各组调试输出走应用内终端，Playwright 走 stderr）；且 benchmark-smoke 未挂任何 CI 门禁，是手动测量工具。触发依赖未来回归（残留调试日志或 stdout 格式演进如 pretty-print），P2 紧迫度与风险面不符，降为 P3 防御性加固。

#### 72. [P3] projects 模式工作区缓存以 (id, origin, branch) 为键且从不逐出，分支切换累积打开的租约与目录

- **域 / 类别**:gateway-host / 性能
- **位置**:`gateway/operator.mjs:97`
- **问题**:projects.open 把每个 (id, origin, branch) 组合的 openWorkspace Promise 永久缓存在 workspaces Map 中，仅 promise reject 时删除；每个工作区持有私有历史目录、.operator.sqlite 的 BEGIN EXCLUSIVE 租约连接与 .claude 转录符号链接，全部要到 gateway.close() 才统一关闭。操作者在同一项目里切换分支并反复 project_select 时，每个新 (id, branch) 组合新建一套工作区，旧条目永不逐出，长时间驻留的网关会累积打开的 SQLite 句柄与目录（WAL 文件、journal 表），且无任何上限。
- **代码证据**:

```
const key = JSON.stringify([id, origin, branch]);
        let workspace = workspaces.get(key);
        if (!workspace) {
          workspace = openWorkspace(worktree, origin ? path : undefined, id);
          workspaces.set(key, workspace);
          void workspace.catch(() => workspaces.delete(key));
        }
        return workspace;
```

- **触发路径与后果**:操作者的 projectsRoot 挂一个多分支项目，桌面会话中在 alpha/main、alpha/dev、alpha/feature 之间往返选择十数次（每次分支变化都会让 codingWorktree 读出新的 selected.branch）；每次选择新键即新建一个 openWorkspace：新目录 + 独占租约 SQLite + 转录目录，全部保持打开直到网关进程退出。数周不关网关的使用会静默累积数百 MB 的目录与大量打开的文件句柄，且在缓存工作区的 SQLite 上持续持有 EXCLUSIVE 锁（虽然各自目录互不冲突，但资源无回收路径）。
- **验证**:核验裁决 **CONFIRMED**。机制属实但影响被夸大：historyRetained 模式下历史目录按 scope 哈希确定性持久化（close 本就不删目录，属设计），真正无界累积的只是打开的 SQLite 句柄/EXCLUSIVE 租约与 Map 条目，单条成本极小、各目录互不冲突、无功能故障，且需长驻网关加反复切换分支才触发，符合 P3「轻微健壮性缺陷、无回收路径」；仍值得报告，建议切换时关闭被替换工作区或加容量上限。

#### 73. [P3] 强制退出面板 radiogroup 的 roving tabindex="-1" 没有按产品规定在旁边写明用途

- **域 / 类别**:web-components / 规范违反
- **位置**:`apps/web/src/app/components/menubar/force-quit-panel.ts:34`
- **问题**:产品 AGENTS.md 明令:tabindex="-1" 只有三种正当用途,「用的地方要在旁边写明」;此处 roving tabindex(选中项 0、其余 -1)属于正当用途之一,但模板与类注释都没有任何说明,后续维护者会误以为是「绕 lint」的老写法而删掉。
- **代码证据**:

```
@for (id of running(); track id) {
  <label class="app-row" [class.selected]="selected() === id">
    <input
      [attr.data-autofocus]="selected() === id ? '' : null"
      [attr.data-q]="id"
      [attr.tabindex]="selected() === id ? 0 : -1"
      [checked]="selected() === id"
      (change)="selected.set(id)"
      name="force-quit-app"
      type="radio"
    />
```

- **触发路径与后果**:无直接运行故障,但违反明令规范:与「不要再写 tabindex="-1" 来绕 lint」的规则文本放在一起读,这条绑定没有任何注释说明它是 radiogroup 的 roving tabindex(整组只有一个停靠点,方向键在组内移动选择),新维护者容易把 -1 删成 0 或按「绕 lint」处理;对照 spotlight.ts 对结果行 tabindex 的用途在 TSDoc 里写明,这里是同类用途却缺注释。
- **验证**:核验裁决 **CONFIRMED**。事实核验无误：line 34 的 roving tabindex 属 AGENTS.md 明列的正当用途之一，仅缺「在旁边写明」的注释；但代码本身功能正确（原生 radio 组本就如此，且项目要求显式 tabindex），无任何运行故障、无用户影响，危害仅限未来维护者误改的假设场景，按定级表属「轻微、降级处理」P3，而非 P2 一般缺陷。仍值得写进报告：属明令规范违反而非可忽略的样式小事，修复只需一行注释，且 spotlight.ts 等同类用途均照规范写明，报告可防规则漂移。

#### 74. [P3] i18n 覆盖门禁只扫单引号字面量 t('key')，运行时拼装的动态 key 全部漏检，缺键会原样露出键名

- **域 / 类别**:web-disk-i18n / 测试质量
- **位置**:`apps/web/src/app/i18n/desktop-i18n-coverage.spec.ts:50`
- **问题**:usedKeys() 的正则只匹配 t('...') 单引号字面量，模板串拼装的动态 key 完全扫不到：t(`apps.terminal.remoteStatus.${status}`)、t(`apps.appstore.section.${category}`)、t(`apps.appstore.listing.${id}.summary`)、t(`localChat.state.${kind}`)、t(`shell.help.${id}.title`) 等。这些 key 恰恰由运行时数据（网关状态、运营方批准的目录 JSON）决定，是唯一会随外部数据新增而漏登记的一类，t() 未命中按约定原样返回 key 本身，界面直接露出键名。
- **代码证据**:

```
// 只匹配完整的字面量参数，避免把拼接表达式的前缀视为目录键。
      const re = /(?:^|[^A-Za-z0-9_])t\('((?:[^'\\]|\\.)*)'(?=\s*[,)])/g;
      for (const match of content.matchAll(re)) {
        const key = match[1];
        if (!key || key.length > 90 || /[\\\n\r]/.test(key)) continue;
        keys.add(key);
      }
```

- **触发路径与后果**:运营方发布一个含新 category 或新 listing id 的批准目录（目录 JSON 是运行时数据、不进仓库），或网关返回一个新的会话状态：`t('apps.appstore.section.' + category)` 在 en/zh 目录里都未登记 → I18n 按约定原样返回 key，App Store 界面直接显示 'apps.appstore.section.games' 这样的原始键名；门禁声称「把漏登记挡在提交前」，但这类 key 从提交到上线全程不被扫描，测试绿着放行。
- **验证**:核验裁决 **PLAUSIBLE**。后果路径前提失实：App Store 目录是仓库内 as const 静态数组（id 钉死 BuiltinDesktopAppId/StoreCategory 封闭联合，非运行时 JSON），listing/credit 键已有 app-store-model.spec 逐项断言中英目录，terminal 唯一无条目的 'idle' 被模板 @if 排除，当前所有动态键家族均无漏键、无可触发路径；且仅扫单引号字面量是代码第 49 行注释明示的设计选择。残余仅为未来新增枚举值漏登记 i18n 时门禁与枚举测试均不拦截的覆盖盲区（仅 app-store 有专项测试），属轻微测试覆盖缺口，故降 P3 保留一条，建议仿 app-store-model.spec 为 terminal/help/coding/local-chat 补枚举测试。

#### 75. [P3] github.scss 约 200 行死选择器：旧工具栏与旧 split-diff 布局残留

- **域 / 类别**:web-github-app / 可维护性
- **位置**:`apps/web/src/app/apps/github/github.scss:343`
- **问题**:以下选择器在 github.html / github.ts 及整个 apps/web 中无任何引用（grep 仅 scss 自身命中）：.gh-branch-control、.gh-branch-create、.gh-auth（含 .gh-toolbar > .gh-auth { display:none }）、.gh-auth-pat、.gh-auth-button、.gh-fetch-icon、.gh-system-icon、.gd-pill、.gh-menu-check、.gh-menu-actions，以及整套旧 split-diff 布局 .gh-diff-grid / .gd-split-cell / .gd-split-old / .gd-split-new / .gh-diff-label / .gd-diff-content / .gh-eyebrow（约 1974–2118 行）。另外 .gh-diff { flex: 0 1 44% } 与 .gh-editor-pane { flex: 1 1 56% } 的分栏比例因两者不会同时渲染（模板中互斥的 @if/@else）而永不生效；窄屏 @container 规则还引用着这些死选择器。
- **代码证据**:

```
.gh-branch-control {
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  gap: 8px;
  padding: 0 10px;
}
（同类死选择器：.gh-branch-create、.gh-auth、.gh-fetch-icon、.gd-pill、.gd-split-cell、.gd-split-old、.gd-split-new、.gh-diff-grid、.gd-diff-content 等，仅在 github.scss 出现）
```

- **触发路径与后果**:无运行时故障，但 2935 行样式表里约 200 行死代码让维护者误以为存在未接线的功能（工具栏内建分支控件、split 并排 diff），排查样式问题时读错路径；违反「简洁、无死代码」的代码哲学，并放大 @container 窄屏规则（引用 .gh-auth-pat/.gh-branch-create）被误改的风险。
- **验证**:核验裁决 **CONFIRMED**。事实复核全部属实（2935 行、行 343 为 .gh-branch-control、死选择器在 html/ts 无引用、@if/@else 互斥、@container 引用死选择器、cb45a236c 佐证），但 P2 不符：P2 指「一般缺陷」，而死 CSS 无触发条件、无任何错误行为（发现自述无运行时故障），纯属维护性清理，正合 P3「轻微，降级处理」；且 .gh-diff 的 44% basis 对单独渲染的 diff 面板仍有效、仅配对失效，实际影响比标题略小。仍值得写进报告：约 200 行死代码有 git 历史证据、inert 窄屏规则违反「无死代码」铁律、清理成本低，不算可忽略。

---

## 三、评审盲区(完整性 critic)

整体盲区不在已覆盖的 5 个目录内部，而在目录边界与「已验收但未上真环境」的链路：1) 产品目录之外的同仓依赖（@aiao/orbit、@aiao/rxdb、apps/aiao-vscode）是桌面协议与数据的另一半实现，从未与桌面侧做过跨包对齐评审；2) 网关的跨机/TLS/多客户端安全边界是本机验收里最薄的一环（LAN 套件未执行）；3) PWA 离线与升级只在本地正式构建上验证，未发布、未经过 Cloudflare 边缘真实组合；4) 多实例并发验证止于浏览器标签页，PWA 独立窗口+标签页并存、Tauri 与浏览器同时写入、强杀中途恢复没有 e2e；5) 主站无 CSP 的既定决策使 GitHub 凭据的静态存储成为高爆炸半径的未审点；6) Tauri 的 Windows/Linux 失败模式仅靠脚本自查，实机空白；7) 多版本跳级升级与回滚组合缺少端到端证据；8) saltline.html 与 approved-apps.json 是「只有摘要没有代码评审」的同源信任边界。补漏优先级建议：跨包协议对齐、网关双机安全、凭据存储专项、线上离线验收。

1. **仓库级跨包契约：@aiao/orbit 协议客户端、@aiao/rxdb 数据引擎、apps/aiao-vscode（Aiao Code 源码）** — 23 个评审域只覆盖产品目录内 5 个代码区。桌面侧 OrbitHost 调用 createOrbit({allowedOrigins}) 与能力协商、RxDB schema 与迁移假设，其对方实现都在仓库根的 packages/orbit、packages/rxdb 和 apps/aiao-vscode，未被本轮评审。失败模式：协议版本/错误码表/能力声明与已发布的 vscode.aiao.io 客户端漂移（桌面注册表里登记的 web.url 指向线上版本，协议不匹配时窗口只显示不兼容原因）；verify-aiao-code 需外网且不进 CI，是唯一真实交叉验证。补漏方向：对 packages/orbit 与桌面 OrbitHost/registry 的协议版本、capabilities 声明做一次跨包对齐评审，并核对 vscode.aiao.io 当前部署版本。
2. **网关跨机安全路径：双机/LAN 连接、TLS 证书信任、多客户端并发配对** — gateway/ 代码已评审且有 tls-listener（仅私有 IPv4、8443）与配对码机制，但验收只到本机生产拓扑；LAN 验收套件与异机端到端仍未执行。失败模式：客户端如何信任网关证书（自签证书固定/校验逻辑只在本机测过）、同一配对码被多台桌面并发占用、PTY 目标授权与断线追赶跨机重连、配对码在局域网明文链路上传输的残留风险。这是产品当前唯一跨信任边界，却是验证最少的边界。补漏方向：对 tls-listener 证书生成/客户端 pin 逻辑 + host-tickets/pairing 的多客户端状态机做专门安全评审，并用双机执行 LAN 套件。
3. **生产环境的 PWA 离线与后台升级链路（US-009 仅本地正式构建验收、未发布）** — pwa.mjs 只验到 manifest/可安装/预缓存清单层面；离线场景全部在本地静态服务器上验收，线上 Cloudflare 边缘（Cache-Control、no-transform、_headers 组合）与真实网络中断下 SW 生命周期未验。失败模式：离线时新 SW 就绪与旧 DB schema 的切换竞态、ngsw 缓存与 OPFS 在浏览器配额压力下互相驱逐、离线重开时 revalidation 被边缘响应破坏、全新设备首次离线使用。补漏方向：发布后增加一次线上离线验收（断网重开 + 后台更新后刷新切换），并评审 SW 更新与 schema-guard 旧页拒写的组合时序。
4. **多实例并发超出标签页范围：PWA 独立窗口 + 普通标签页同源并存、双窗口并发写入、进程被杀中途** — multi-tab 组覆盖标签页互同步，但 README 声明安装版与同源浏览器标签页共用站点数据——独立窗口与标签页同时在线（窗口布局租约、会话恢复领取、后台同步计时）没有任何 e2e；Tauri 与浏览器的数据隔离只验证了「各自写入后重开读回」，未验证同时写入；浏览器/OS 强杀在写事务中途（WAL 恢复 vs 会话恢复租约、Vivari 磁盘复制半程）的恢复路径主要靠单测。失败模式：同源两实例同时编辑同一文档/布局互相覆盖、租约误判导致窗口恢复丢状态。补漏方向：补一条独立窗口+标签页并存的冒烟，以及强杀进程后重开的数据一致性检查。
5. **GitHub 凭据静态存储与主站无 CSP 的 XSS 爆炸半径 + oauth 返回页** — README 明确主站不放 CSP（Pages 会拼接同名响应头），即主 origin 任何 XSS 都直接拿到全部数据；GitHub OAuth token/PAT 持久化在浏览器存储中的具体位置、是否可吊销、是否明文，未见专门评审结论；public/github-oauth-return.html 回调页的 state 校验与开放重定向只在 e2e 用替身走通。失败模式：一次注入即可静默导出用户 GitHub 凭据并推送恶意提交；回调页参数处理不当可被当作钓鱼中转。补漏方向：专项评审凭据持久化路径（含 Tauri 侧的存储）与 oauth-return 页参数校验，必要时把 CSP 决策重新摆上桌面（如用 meta CSP 替代响应头）。
6. **Tauri 跨平台失败模式：Windows 实机路径/文件系统语义与 Linux 空白** — apps/tauri 代码已评审且 macOS arm64 候选大量实测，但 Windows 仅剩脚本（windows-installer-inspection.ps1、verify-windows-distribution）与候选对，实机待验收；Linux 无任何故事。失败模式：虚拟磁盘文件名在 Windows 的非法字符/保留名（CON、PRN）、大小写不敏感冲突、NTFS 锁定下暂存替换的强杀路径、路径分隔符在迁移与归档校验里的假设、安装器签名校验。补漏方向：对 tauri 源码做一次 Windows 语义走查（路径处理、升级暂存、迁移 fixture），并尽快执行 Windows 实机候选。
7. **多版本跳级升级与回滚组合：B0 旧构建 → 当前版、OPFS 文件体随 schema 迁移、备份恢复的同 schema 限制** — upgrade-previous/upgrade-legacy 覆盖相邻版本升级，回滚保护表与旧标签页拒写已验；但「很旧版本（B0 前无降级保护）一次跳到当前」、实体迁移时文件体句柄的键随实体改名/合并的处理、以及「同 schema 跨 Origin 恢复」在用户实际跨版本备份时的表现，缺少端到端证据。失败模式：跳级升级后 OPFS 文件失联、回滚到受保护前的部署静默丢数据。补漏方向：补一条 legacy→当前的多版本跳级升级冒烟（含文件体读回），并对 desktop-restore 的 schema 比对逻辑做对抗评审。
8. **不可审的同源产物与运营发布路径：saltline.html 与 approved-apps.json 真实目录上线** — saltline.html 是打包单文件游戏，格式化工具不碰、评审视为不透明字节，只校验摘要；它跑在桌面同源 iframe，等价于拥有 RxDB/OPFS 全权限的脚本。approved-apps.json 当前为空，US-207 全流程只用本地 fixture 验证——真实远程应用的分发（CDN 改写、CORP/CORS 头、重定向、摘要固定）从未在真实托管上跑过。失败模式：未来更新游戏文件时恶意代码只要通过摘要登记即可上生产；首个真实批准应用上线时缓存验真/头校验在真实 CDN 行为下失守。补漏方向：把 saltline.html 的构建来源（上游文件、构建命令）纳入供应链记录；运营上线前先发布一个内部测试应用走一遍真实 install/update/rollback。

---

## 四、附录:被验证否决的候选发现(16 条)

以下候选发现在反驳核验或定级复核阶段被否决(评审员误读、行号失实、问题不存在、或属于既有设计决策),列出以供复核。

| 标题                                                                                                           | 位置                                                          | 否决原因  |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | --------- |
| push() 分支指针更新无 CAS：并发推送会静默孤立先到一方的提交                                                    | `apps/web/src/app/services/github-repository.ts:522`          | REFUTED   |
| waitForServiceWorkerControl 的 60s 超时不覆盖 sw.ready 的 await，ready 永不落定时会无限挂起                    | `apps/web/src/app/services/ngsw-prefetch.ts:32`               | PLAUSIBLE |
| photo-encoder 的浏览器光栅化逻辑没有任何直接单测，全部消费者都以 mock 替代                                     | `apps/web/src/app/services/photo-encoder.ts:96`               | REFUTED   |
| RemoteTargets.entries 对损坏/旧版存储数据抛错，模板绑定崩溃且无 UI 恢复路径                                    | `apps/web/src/app/services/remote-targets.ts:90`              | PLAUSIBLE |
| SystemSettingsStore 写失败后无任何 UI 反馈与重试入口，改动静默丢失且跨标签页采用被永久停用                     | `apps/web/src/app/services/system-settings.ts:172`            | REFUTED   |
| 生产 web 构建整页无任何 CSP，与 Tauri 构建的严格 CSP 完全不对称                                                | `apps/web/src/index.html:1`                                   | REFUTED   |
| isTabbable 不检查祖先的 visibility:hidden，焦点陷阱可把焦点移到不可见元素上                                    | `apps/web/src/app/shared/focus-trap.ts:23`                    | REFUTED   |
| 批次日志复用 isRequiredDiskPath，卷根下的导入/复制/生成副本必然失败并报「中断记录」误导文案                    | `apps/web/src/app/disk/disk-batch.ts:36`                      | REFUTED   |
| Messages 关窗恒放行：发送失败的未发消息随窗口销毁静默丢失                                                      | `apps/web/src/app/apps/messages/messages.ts:478`              | REFUTED   |
| 事件编辑器用全局 document.querySelector('.ce-name') 聚焦，双窗口时焦点落到另一个窗口的面板                     | `apps/web/src/app/apps/calendar/calendar-event-editor.ts:205` | REFUTED   |
| remember 授权只绑定文件名不绑定内容，模型可在剩余会话内免确认写入任意载荷                                      | `gateway/workspace-grant.mjs:11`                              | REFUTED   |
| 宿主页握手不预验父页来源，且先摘监听器再校验 port，首条无 port 消息使该 iframe 实例永久失联                    | `gateway/overlay-host-browser.mjs:76`                         | PLAUSIBLE |
| 历史回放对工具结果零脱敏：非网关会话的原始 tool_result 内容原样进入历史消息流                                  | `gateway/history-worker.mjs:67`                               | REFUTED   |
| a11y 组用 aria-hidden 落定前的旧快照断言「后台窗口隐藏计数」，慢机下假失败                                     | `apps/e2e/src/groups/a11y.mjs:1040`                           | REFUTED   |
| a11y 组「Put Back」按 Enter 后不验证任何效果，恢复动作回归时静默通过                                           | `apps/e2e/src/groups/a11y.mjs:1765`                           | CONFIRMED |
| applications-protection.mjs 的 reverted() 把「文件仍在目录里」等价为「删除被撤销」，删除命令从未生效时检查假绿 | `apps/e2e/src/groups/applications-protection.mjs:95`          | PLAUSIBLE |

---

_本报告由多 agent 深度评审工作流生成:23 域评审员 + 两级对抗验证 + 完整性 critic,共 195 个 agent、约 1.8 小时。原始工作流输出:`wf_6164c6e8-a82`。_
