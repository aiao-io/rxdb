# rxio-devtools

RxDB 与浏览器 DevTools Extension 之间的开发期连接器。它通过当前页面的 `window.postMessage` 发送事件、数据库摘要、实体查询结果和分支操作结果。

## 只在开发环境启用

这个包暴露了数据库检查、查询、分支变更和断开能力，禁止在生产构建中初始化。

```ts
if (import.meta.env.DEV && typeof window !== 'undefined') {
  const { getDevToolsConnector } = await import('@aiao/rxio-devtools');
  getDevToolsConnector().init(rxdb, getEntityMetadata);
}
```

调用方负责确保生产 bundle 不执行 `init()`。`enabled: false` 可用于测试或显式关闭，但不能替代构建期的开发环境门禁。

## 生命周期

- `getDevToolsConnector()` 返回页面级 connector 单例。
- `init(rxdb, getEntityMetadata)` 注册 RxDB 实例、读取实体 metadata、监听 RxDB 事件并发送 `HANDSHAKE`。
- DevTools 返回 `HANDSHAKE_ACK` 后，connector 发送实时事件，并刷新握手前的内存事件缓冲区。
- 对同一个 RxDB 对象重复 `init()` 是幂等操作，不会重复握手、读取 metadata 或注册监听。
- `init()` 第三个参数可显式补充 `i18n` 与 `mutationPolicy`；同实例只有选项改变时才清理旧会话并重新握手。
- 当前协议明确只支持一个 RxDB 实例。第二个不同实例会在读取其 metadata、修改映射或注册监听前抛错。
- `disconnect()` 只断开 connector 通信、清理监听和缓冲区，不调用 `rxdb.disconnectAll()`。
- `DISCONNECT_RXDB` 或 `window.__AIAO_RXIO_DEVTOOLS__.disconnectRxdb()` 会请求关闭 RxDB：
  - `graceful`：`disconnectAll()` 成功，随后清理实例和监听；
  - `forced`：graceful 失败，但本地 Worker 终止或 SharedWorker port 关闭成功，随后清理；
  - `failed`：关闭、超时或强制释放失败，保留实例、监听和全局 helper，允许重试；
  - `not-connected`：当前没有已注册实例。

## SSR

`init()` 和 `disconnect()` 在没有 `window` 的环境中是 no-op。仍建议把动态导入和初始化放在浏览器开发环境分支内，避免服务端无意义加载。

## 国际化检视

应用把已有的 `I18n` 实例作为结构端口传入，连接器不创建国际化单例，也不依赖 `@aiao/rxio-i18n`：

```ts
getDevToolsConnector().init(rxdb, getEntityMetadata, {
  i18n,
  mutationPolicy: 'allow'
});
```

面板的 I18n 页显示当前语言、目录每一层的文案与来源、最高优先级版本、缺失 key 及首次观察时间。`database.inspect` 的可选 `i18n` 字段携带快照；既有 `database.events` 经 `I18N_CHANGED` 推送后续变化。未注入端口时原响应不增加字段，现有 wire 的领域、操作名和握手结构保持兼容。

清空按钮只在 `canClearMissing: true` 时出现，该值同时要求 `full` 档、`mutationPolicy: 'allow'`、可用 settings provider 与显式清空端口。请求沿既有 `settings.clear` 发送精确参数 `{ scope: 'i18n-missing' }`，只删除国际化诊断。未知 scope 拒绝；未带 scope 的旧请求继续委托原 provider，原本不支持全量清空的 provider 仍返回原拒绝结果。旧 connector 缺少 `i18n` 字段时，新面板不会发出诊断清空请求。

## 通信与威胁模型

connector 只接受：

- `event.source === window`；
- `event.origin` 为空或等于当前页面 origin；
- 完整且无额外字段的 message envelope；
- 已知消息类型、合法方向和对应命令 payload。

这些检查用于拒绝 malformed 消息，**不是身份认证**。任何能在同一页面执行 JavaScript 的脚本，都可能构造一条完全合法的 `window.postMessage` 命令。把 token 放进同一个可观察、可重放的 `postMessage` 通道只会制造安全幻觉，因此本包不实现这种 token。

真正可信的 capability 需要 Extension 在隔离边界中建立不可由页面脚本伪造的通道；这涉及包外 Extension 协议，当前未实现。在此之前，只能把本包视为开发工具，并把页面上的第三方脚本视为同等可信。

### 危险命令

- `DISCONNECT_RXDB`：关闭当前 RxDB 实例；
- `QUERY_ENTITY`：读取指定实体，`limit` 仅允许缺省或 `1..1000` 的安全整数；
- `SWITCH_BRANCH`：切换分支；
- `CREATE_BRANCH`：创建分支；
- `DELETE_BRANCH`：删除分支。

malformed envelope 或 payload 会被静默拒绝，不会进入命令 handler，也不会把非法 `limit` 回退成默认值。

## 加密字段策略

`getEntityMetadata` 返回的 `encryptedPropertyMap` 是唯一加密字段来源。connector 在初始化时建立字段映射，并执行以下规则：

- `QUERY_ENTITY` 的结果中，metadata 声明的顶层字段始终替换为 `[encrypted]`；
- 事件 `entities[].patch`、`entities[].inversePatch`、`entities[].data` 使用同一遮罩规则；
- 非敏感字段保持不变；
- 只解释顶层字段名，不解析 `profile.ssn` 一类嵌套路径；嵌套对象中的同名字段不会被递归替换；
- 不提供明文 opt-in，DevTools 永远不会通过本协议请求返回 metadata 声明字段的明文；
- serializer 仍会遮罩符合已知加密 envelope 格式的字符串。

如果 metadata 漏报字段，connector 无法猜测其敏感性。实体 metadata 的正确性属于上游安全契约。

## bigint / binary wire 表示

`QUERY_ENTITY`、`EVENT`、history/change、conflict 和分支响应共用只读 serializer。该表示只服务 DevTools 通信与展示，不用于实体写回或 change 持久化：

```ts
type DevToolsBigIntValue = { $rxdb: 1; type: 'bigint'; value: string };
type DevToolsBinaryValue = {
  $rxdb: 1;
  type: 'binary';
  encoding: 'base64url';
  value: string;
  byteLength: number;
};
```

- bigint 使用精确十进制字符串；
- binary 复制当前 `Uint8Array` 视图后编码为无 padding 的 base64url；
- serializer 不修改实体、patch 或输入字节；
- metadata 声明的加密字段先替换为 `[encrypted]`，再进入 serializer，因此不会暴露明文或 binary 长度；
- 面板只识别 `$rxdb: 1` 的合法已知 envelope，其他版本显示 `unsupported`，不会猜测解码。

## Fileoverview

RxDB DevTools 集成包 —— 页面侧连接器与 `window.postMessage` 线协议。

## Remarks

入口导出的是**协议的完整表面**：连接器 + 消息类型 + 类型守卫 + 消息工厂。
DevTools 扩展与本包共用这一套定义，任何一侧自己重写协议形状都会在版本漂移时
静默失配（一侧多一个字段，另一侧的 guard 把整条消息判非法却不报错）。
因此新增消息类型时，`types.ts` 与本文件必须一并更新。

## Classes

| Class                                                                | Description                                             |
| -------------------------------------------------------------------- | ------------------------------------------------------- |
| [DevToolsConnector](/api/rxio-devtools/classes/DevToolsConnector.md) | RxDB DevTools 连接器。                                  |
| [EventBuffer](/api/rxio-devtools/classes/EventBuffer.md)             | 事件缓冲区 在 DevTools 断开连接时缓存事件，重连后 flush |
| [SequenceGenerator](/api/rxio-devtools/classes/SequenceGenerator.md) | 序列号生成器类 生成单调递增的序列号，用于事件排序       |

## Interfaces

| Interface                                                                                               | Description                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [BranchesMessage](/api/rxio-devtools/interfaces/BranchesMessage.md)                                     | 分支列表响应。                                                                                                                                         |
| [ClearMessage](/api/rxio-devtools/interfaces/ClearMessage.md)                                           | 清除 DevTools 事件消息。                                                                                                                               |
| [ConnectorDatabasePorts](/api/rxio-devtools/interfaces/ConnectorDatabasePorts.md)                       | `database` 领域的接入口；**三项缺一不可**。                                                                                                            |
| [ConnectorProviderPorts](/api/rxio-devtools/interfaces/ConnectorProviderPorts.md)                       | 装配页内 provider 接缝的输入。                                                                                                                         |
| [ConnectorProviderRegistry](/api/rxio-devtools/interfaces/ConnectorProviderRegistry.md)                 | 页内装配出来的 registry。                                                                                                                              |
| [CreateBranchMessage](/api/rxio-devtools/interfaces/CreateBranchMessage.md)                             | 创建分支命令。                                                                                                                                         |
| [DbInfoEntity](/api/rxio-devtools/interfaces/DbInfoEntity.md)                                           | `DB_INFO` 中单个实体的摘要。                                                                                                                           |
| [DbInfoMessage](/api/rxio-devtools/interfaces/DbInfoMessage.md)                                         | 数据库信息响应。                                                                                                                                       |
| [DbInfoPayload](/api/rxio-devtools/interfaces/DbInfoPayload.md)                                         | 数据库信息响应载荷。                                                                                                                                   |
| [DbModelInfoEntity](/api/rxio-devtools/interfaces/DbModelInfoEntity.md)                                 | `DB_MODEL_INFO` 中单个实体的模型。                                                                                                                     |
| [DbModelInfoMessage](/api/rxio-devtools/interfaces/DbModelInfoMessage.md)                               | 数据库模型信息响应；旧面板会忽略未知消息类型。                                                                                                         |
| [DbModelInfoPayload](/api/rxio-devtools/interfaces/DbModelInfoPayload.md)                               | 数据库模型信息响应载荷。                                                                                                                               |
| [DeleteBranchMessage](/api/rxio-devtools/interfaces/DeleteBranchMessage.md)                             | 删除分支命令。                                                                                                                                         |
| [DevToolsAuthorizationInput](/api/rxio-devtools/interfaces/DevToolsAuthorizationInput.md)               | 一次操作授权的输入；三项配置全部来自本地，`domain` / `operation` 来自 wire。                                                                           |
| [DevToolsBigIntValue](/api/rxio-devtools/interfaces/DevToolsBigIntValue.md)                             | 仅供 DevTools wire protocol 使用的精确 bigint 表示。                                                                                                   |
| [DevToolsBinaryValue](/api/rxio-devtools/interfaces/DevToolsBinaryValue.md)                             | 仅供 DevTools wire protocol 使用的二进制表示。                                                                                                         |
| [DevToolsChunkSink](/api/rxio-devtools/interfaces/DevToolsChunkSink.md)                                 | 分块传输的字节下沉口。                                                                                                                                 |
| [DevToolsChunkSource](/api/rxio-devtools/interfaces/DevToolsChunkSource.md)                             | 分块传输的字节来源；[DevToolsChunkSink](/api/rxio-devtools/interfaces/DevToolsChunkSink.md) 的反向。                                                   |
| [DevToolsClock](/api/rxio-devtools/interfaces/DevToolsClock.md)                                         | 协议时钟端口。                                                                                                                                         |
| [DevToolsConnectorEndpoint](/api/rxio-devtools/interfaces/DevToolsConnectorEndpoint.md)                 | connector 侧 v2 端点。                                                                                                                                 |
| [DevToolsConnectorEndpointPorts](/api/rxio-devtools/interfaces/DevToolsConnectorEndpointPorts.md)       | 端点的构造端口。                                                                                                                                       |
| [DevToolsConnectorNegotiation](/api/rxio-devtools/interfaces/DevToolsConnectorNegotiation.md)           | connector 协商机。                                                                                                                                     |
| [DevToolsConnectorNegotiationPorts](/api/rxio-devtools/interfaces/DevToolsConnectorNegotiationPorts.md) | connector 协商机的构造端口。                                                                                                                           |
| [DevToolsConnectorTransport](/api/rxio-devtools/interfaces/DevToolsConnectorTransport.md)               | connector 传输层的最小抽象。                                                                                                                           |
| [DevToolsEntityField](/api/rxio-devtools/interfaces/DevToolsEntityField.md)                             | 传给 DevTools 的单个模型字段；不含默认值、校验器、函数或约束。                                                                                         |
| [DevToolsEntityFieldOption](/api/rxio-devtools/interfaces/DevToolsEntityFieldOption.md)                 | 枚举值的安全展示选项。                                                                                                                                 |
| [DevToolsEntityMetadata](/api/rxio-devtools/interfaces/DevToolsEntityMetadata.md)                       | DevTools 实际读取的实体元数据子集。                                                                                                                    |
| [DevToolsEntityModel](/api/rxio-devtools/interfaces/DevToolsEntityModel.md)                             | 传给 DevTools 的实体模型安全投影。                                                                                                                     |
| [DevToolsErrorFramePayload](/api/rxio-devtools/interfaces/DevToolsErrorFramePayload.md)                 | `ERROR` 载荷；`requestId` 为 `null` 表示 session 级错误，无对应请求。                                                                                  |
| [DevToolsErrorOptions](/api/rxio-devtools/interfaces/DevToolsErrorOptions.md)                           | 创建错误 envelope 时的可选项。                                                                                                                         |
| [DevToolsErrorPayload](/api/rxio-devtools/interfaces/DevToolsErrorPayload.md)                           | 对外错误 envelope。                                                                                                                                    |
| [DevToolsEventPayload](/api/rxio-devtools/interfaces/DevToolsEventPayload.md)                           | `EVENT` 载荷。                                                                                                                                         |
| [DevToolsFilesProviderWithSource](/api/rxio-devtools/interfaces/DevToolsFilesProviderWithSource.md)     | 同时具备出站字节源与入站落盘口的 `files` provider。                                                                                                    |
| [DevToolsHandshakeCapabilities](/api/rxio-devtools/interfaces/DevToolsHandshakeCapabilities.md)         | connector 在 HANDSHAKE 中告知的能力面。                                                                                                                |
| [DevToolsI18nMessage](/api/rxio-devtools/interfaces/DevToolsI18nMessage.md)                             | 一条可检视的目录消息。                                                                                                                                 |
| [DevToolsI18nMissingMessage](/api/rxio-devtools/interfaces/DevToolsI18nMissingMessage.md)               | 缺失文案诊断的 wire 形状。                                                                                                                             |
| [DevToolsI18nPort](/api/rxio-devtools/interfaces/DevToolsI18nPort.md)                                   | 应用显式注入的结构端口，DevTools 无需依赖任何国际化实现包。                                                                                            |
| [DevToolsI18nSnapshot](/api/rxio-devtools/interfaces/DevToolsI18nSnapshot.md)                           | database.inspect 的可选国际化快照。                                                                                                                    |
| [DevToolsInvalidDateValue](/api/rxio-devtools/interfaces/DevToolsInvalidDateValue.md)                   | 仅供 DevTools wire protocol 使用的非法 Date 表示。                                                                                                     |
| [DevToolsMessage](/api/rxio-devtools/interfaces/DevToolsMessage.md)                                     | 基础消息结构。                                                                                                                                         |
| [DevToolsNativeEntry](/api/rxio-devtools/interfaces/DevToolsNativeEntry.md)                             | 一条原生目录项。                                                                                                                                       |
| [DevToolsNativeFilesProvider](/api/rxio-devtools/interfaces/DevToolsNativeFilesProvider.md)             | 原生 `files` provider；在 [DevToolsFilesProviderWithSource](/api/rxio-devtools/interfaces/DevToolsFilesProviderWithSource.md) 之上多一个快照回收入口。 |
| [DevToolsNativeFilesProviderPorts](/api/rxio-devtools/interfaces/DevToolsNativeFilesProviderPorts.md)   | 原生 `files` provider 的构造端口。                                                                                                                     |
| [DevToolsNativeFilesystem](/api/rxio-devtools/interfaces/DevToolsNativeFilesystem.md)                   | provider 需要宿主提供的最小文件能力。                                                                                                                  |
| [DevToolsNativeSnapshotPorts](/api/rxio-devtools/interfaces/DevToolsNativeSnapshotPorts.md)             | 原生快照来源的构造端口。                                                                                                                               |
| [DevToolsOpfsFilesProvider](/api/rxio-devtools/interfaces/DevToolsOpfsFilesProvider.md)                 | OPFS `files` provider；额外暴露与 transferId 绑定的 sink 工厂。                                                                                        |
| [DevToolsOpfsFilesProviderPorts](/api/rxio-devtools/interfaces/DevToolsOpfsFilesProviderPorts.md)       | OPFS provider 的构造端口。                                                                                                                             |
| [DevToolsOptions](/api/rxio-devtools/interfaces/DevToolsOptions.md)                                     | RxDB DevTools 配置选项。                                                                                                                               |
| [DevToolsPanelDownloadRequest](/api/rxio-devtools/interfaces/DevToolsPanelDownloadRequest.md)           | 一次下载调用的入参。                                                                                                                                   |
| [DevToolsPanelEndpoint](/api/rxio-devtools/interfaces/DevToolsPanelEndpoint.md)                         | panel 数据面客户端。                                                                                                                                   |
| [DevToolsPanelEndpointPorts](/api/rxio-devtools/interfaces/DevToolsPanelEndpointPorts.md)               | panel 数据面客户端的构造端口。                                                                                                                         |
| [DevToolsPanelNegotiation](/api/rxio-devtools/interfaces/DevToolsPanelNegotiation.md)                   | panel 协商机。                                                                                                                                         |
| [DevToolsPanelNegotiationPorts](/api/rxio-devtools/interfaces/DevToolsPanelNegotiationPorts.md)         | panel 协商机的构造端口。                                                                                                                               |
| [DevToolsPanelUploadRequest](/api/rxio-devtools/interfaces/DevToolsPanelUploadRequest.md)               | 一次上传调用的入参。                                                                                                                                   |
| [DevToolsPanelUploadSource](/api/rxio-devtools/interfaces/DevToolsPanelUploadSource.md)                 | 上传的字节来源。                                                                                                                                       |
| [DevToolsProtocolHelloPayload](/api/rxio-devtools/interfaces/DevToolsProtocolHelloPayload.md)           | `PROTOCOL_HELLO` 载荷。                                                                                                                                |
| [DevToolsProvider](/api/rxio-devtools/interfaces/DevToolsProvider.md)                                   | 一个领域的 provider 实现。                                                                                                                             |
| [DevToolsProviderDescriptor](/api/rxio-devtools/interfaces/DevToolsProviderDescriptor.md)               | provider descriptor；每个领域最多一份。                                                                                                                |
| [DevToolsProviderLimits](/api/rxio-devtools/interfaces/DevToolsProviderLimits.md)                       | provider 声明的资源限制。                                                                                                                              |
| [DevToolsProviderOptions](/api/rxio-devtools/interfaces/DevToolsProviderOptions.md)                     | 页内 provider 装配中需要宿主显式注入的那一部分。                                                                                                       |
| [DevToolsProviderRegistry](/api/rxio-devtools/interfaces/DevToolsProviderRegistry.md)                   | 端点访问 provider 的全部接缝。                                                                                                                         |
| [DevToolsRequestPayload](/api/rxio-devtools/interfaces/DevToolsRequestPayload.md)                       | `REQUEST` 载荷；`params` 的领域形状由 provider 层校验，wire 层只保证键存在。                                                                           |
| [DevToolsResponsePayload](/api/rxio-devtools/interfaces/DevToolsResponsePayload.md)                     | `RESPONSE` 载荷。                                                                                                                                      |
| [DevToolsRxdbDatabaseProvider](/api/rxio-devtools/interfaces/DevToolsRxdbDatabaseProvider.md)           | `database` provider；额外暴露订阅回收入口。                                                                                                            |
| [DevToolsRxdbDatabaseProviderPorts](/api/rxio-devtools/interfaces/DevToolsRxdbDatabaseProviderPorts.md) | `database` provider 的构造端口。                                                                                                                       |
| [DevToolsSnapshotCursor](/api/rxio-devtools/interfaces/DevToolsSnapshotCursor.md)                       | 分页游标；三个绑定条件（session、snapshot、页边界）里的后两个由它承载。                                                                                |
| [DevToolsSnapshotEntry](/api/rxio-devtools/interfaces/DevToolsSnapshotEntry.md)                         | 快照的一条原始条目；`side` 由读取它的端口决定，不由条目自己声明。                                                                                      |
| [DevToolsSnapshotLock](/api/rxio-devtools/interfaces/DevToolsSnapshotLock.md)                           | storage 全局独占锁。                                                                                                                                   |
| [DevToolsSnapshotPage](/api/rxio-devtools/interfaces/DevToolsSnapshotPage.md)                           | 一页快照记录。                                                                                                                                         |
| [DevToolsSnapshotPorts](/api/rxio-devtools/interfaces/DevToolsSnapshotPorts.md)                         | 构造快照仓库所需的外部依赖。                                                                                                                           |
| [DevToolsSnapshotSource](/api/rxio-devtools/interfaces/DevToolsSnapshotSource.md)                       | 快照的物化来源，由持有 storage 全局独占锁的一方实现。                                                                                                  |
| [DevToolsSnapshotStore](/api/rxio-devtools/interfaces/DevToolsSnapshotStore.md)                         | 一个 session 的快照仓库；**同时最多持有一份**活跃快照。                                                                                                |
| [DevToolsTransferChunkPayload](/api/rxio-devtools/interfaces/DevToolsTransferChunkPayload.md)           | `TRANSFER_CHUNK` 载荷。                                                                                                                                |
| [DevToolsTransferIdPayload](/api/rxio-devtools/interfaces/DevToolsTransferIdPayload.md)                 | `TRANSFER_COMPLETE` / `TRANSFER_CANCEL` 载荷。                                                                                                         |
| [DevToolsTransferStartPayload](/api/rxio-devtools/interfaces/DevToolsTransferStartPayload.md)           | `TRANSFER_START` 载荷。                                                                                                                                |
| [DevToolsV2Envelope](/api/rxio-devtools/interfaces/DevToolsV2Envelope.md)                               | 单一消息类型的 v2 envelope。                                                                                                                           |
| [DevToolsV2EnvelopeShape](/api/rxio-devtools/interfaces/DevToolsV2EnvelopeShape.md)                     | 外层校验通过、payload 尚未校验的 v2 消息形状。                                                                                                         |
| [DevToolsV2HandshakeAckPayload](/api/rxio-devtools/interfaces/DevToolsV2HandshakeAckPayload.md)         | v2 `HANDSHAKE_ACK` 载荷。                                                                                                                              |
| [DevToolsV2HandshakePayload](/api/rxio-devtools/interfaces/DevToolsV2HandshakePayload.md)               | v2 `HANDSHAKE` 载荷。                                                                                                                                  |
| [DevToolsV2MessageOptions](/api/rxio-devtools/interfaces/DevToolsV2MessageOptions.md)                   | [createDevToolsV2Message](/api/rxio-devtools/functions/createDevToolsV2Message.md) 的固定字段。                                                        |
| [DevToolsV2PayloadMap](/api/rxio-devtools/interfaces/DevToolsV2PayloadMap.md)                           | 消息类型到载荷类型的映射。                                                                                                                             |
| [DevToolsVersionManager](/api/rxio-devtools/interfaces/DevToolsVersionManager.md)                       | DevTools 实际调用的分支写操作子集。                                                                                                                    |
| [DisconnectRxdbMessage](/api/rxio-devtools/interfaces/DisconnectRxdbMessage.md)                         | 请求断开 RxDB 实例。                                                                                                                                   |
| [DisconnectRxdbResultMessage](/api/rxio-devtools/interfaces/DisconnectRxdbResultMessage.md)             | 断开 RxDB 实例的结果。                                                                                                                                 |
| [DisconnectRxdbResultPayload](/api/rxio-devtools/interfaces/DisconnectRxdbResultPayload.md)             | 断开 RxDB 实例的结果载荷。                                                                                                                             |
| [EntityDataMessage](/api/rxio-devtools/interfaces/EntityDataMessage.md)                                 | 实体查询结果。                                                                                                                                         |
| [EntityDataPayload](/api/rxio-devtools/interfaces/EntityDataPayload.md)                                 | 实体查询结果载荷。                                                                                                                                     |
| [EventMessage](/api/rxio-devtools/interfaces/EventMessage.md)                                           | 事件消息。                                                                                                                                             |
| [GetBranchesMessage](/api/rxio-devtools/interfaces/GetBranchesMessage.md)                               | 获取分支列表命令。                                                                                                                                     |
| [HandshakeAckMessage](/api/rxio-devtools/interfaces/HandshakeAckMessage.md)                             | 握手确认消息。                                                                                                                                         |
| [HandshakeMessage](/api/rxio-devtools/interfaces/HandshakeMessage.md)                                   | 握手消息。                                                                                                                                             |
| [HandshakePayload](/api/rxio-devtools/interfaces/HandshakePayload.md)                                   | 握手载荷：协议版本 + 本页授予的能力档。                                                                                                                |
| [InspectDbMessage](/api/rxio-devtools/interfaces/InspectDbMessage.md)                                   | 数据库检查命令。                                                                                                                                       |
| [PingMessage](/api/rxio-devtools/interfaces/PingMessage.md)                                             | DevTools 状态探测消息。                                                                                                                                |
| [QueryEntityMessage](/api/rxio-devtools/interfaces/QueryEntityMessage.md)                               | 实体查询命令。                                                                                                                                         |
| [QueryEntityPayload](/api/rxio-devtools/interfaces/QueryEntityPayload.md)                               | 实体查询命令参数。                                                                                                                                     |
| [SerializedEvent](/api/rxio-devtools/interfaces/SerializedEvent.md)                                     | 序列化后的 RxDB 事件。                                                                                                                                 |
| [SwitchBranchMessage](/api/rxio-devtools/interfaces/SwitchBranchMessage.md)                             | 切换分支命令。                                                                                                                                         |

## Type Aliases

| Type Alias                                                                                                    | Description                                                                                                |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [AnyDevToolsMessage](/api/rxio-devtools/type-aliases/AnyDevToolsMessage.md)                                   | 所有合法 RxDB DevTools 消息。                                                                              |
| [DevToolsAuthorization](/api/rxio-devtools/type-aliases/DevToolsAuthorization.md)                             | 授权结论。                                                                                                 |
| [DevToolsCancelTimer](/api/rxio-devtools/type-aliases/DevToolsCancelTimer.md)                                 | 取消一个已登记的定时任务。                                                                                 |
| [DevToolsCapability](/api/rxio-devtools/type-aliases/DevToolsCapability.md)                                   | 页面授予 DevTools 的命令能力档位。                                                                         |
| [DevToolsCommandMessage](/api/rxio-devtools/type-aliases/DevToolsCommandMessage.md)                           | 所有允许进入页面命令处理器的消息。                                                                         |
| [DevToolsConnectorNegotiationMessage](/api/rxio-devtools/type-aliases/DevToolsConnectorNegotiationMessage.md) | connector 协商机会发出的消息：eager legacy 握手，或 v2 帧。                                                |
| [DevToolsConnectorNegotiationState](/api/rxio-devtools/type-aliases/DevToolsConnectorNegotiationState.md)     | connector 协商机的状态。                                                                                   |
| [DevToolsControlPlaneErrorCode](/api/rxio-devtools/type-aliases/DevToolsControlPlaneErrorCode.md)             | 控制面错误码。                                                                                             |
| [DevToolsEntityErrorCode](/api/rxio-devtools/type-aliases/DevToolsEntityErrorCode.md)                         | [DEVTOOLS\_ENTITY\_ERROR\_CODES](/api/rxio-devtools/variables/DEVTOOLS_ENTITY_ERROR_CODES.md) 的联合类型。 |
| [DevToolsEntityFieldType](/api/rxio-devtools/type-aliases/DevToolsEntityFieldType.md)                         | 模型字段类型；只允许表格展示所需的稳定字符串。                                                             |
| [DevToolsErrorCode](/api/rxio-devtools/type-aliases/DevToolsErrorCode.md)                                     | v2 对外可见的全部错误码。                                                                                  |
| [DevToolsErrorOrigin](/api/rxio-devtools/type-aliases/DevToolsErrorOrigin.md)                                 | 错误的来源平台。                                                                                           |
| [DevToolsMutationPolicy](/api/rxio-devtools/type-aliases/DevToolsMutationPolicy.md)                           | owner 是否为写操作单独开口。                                                                               |
| [DevToolsOpfsEntry](/api/rxio-devtools/type-aliases/DevToolsOpfsEntry.md)                                     | 一条目录项；`entries` 只在目录上出现。                                                                     |
| [DevToolsPanelDownloadResult](/api/rxio-devtools/type-aliases/DevToolsPanelDownloadResult.md)                 | 一次下载的结果。                                                                                           |
| [DevToolsPanelNegotiationMessage](/api/rxio-devtools/type-aliases/DevToolsPanelNegotiationMessage.md)         | panel 协商机会发出的消息：v2 帧，或 v1 facade 里的 legacy ACK。                                            |
| [DevToolsPanelNegotiationState](/api/rxio-devtools/type-aliases/DevToolsPanelNegotiationState.md)             | panel 协商机的状态。                                                                                       |
| [DevToolsPanelRequestResult](/api/rxio-devtools/type-aliases/DevToolsPanelRequestResult.md)                   | 一次请求的结果；**永不 reject**——错误是值，调用方不需要 try/catch。                                        |
| [DevToolsPanelUploadResult](/api/rxio-devtools/type-aliases/DevToolsPanelUploadResult.md)                     | 一次上传的结果。                                                                                           |
| [DevToolsProviderDomain](/api/rxio-devtools/type-aliases/DevToolsProviderDomain.md)                           | provider 领域。                                                                                            |
| [DevToolsProviderErrorCode](/api/rxio-devtools/type-aliases/DevToolsProviderErrorCode.md)                     | provider 数据面错误码。                                                                                    |
| [DevToolsProviderKind](/api/rxio-devtools/type-aliases/DevToolsProviderKind.md)                               | 领域到语义 kind 的映射。                                                                                   |
| [DevToolsProviderOperation](/api/rxio-devtools/type-aliases/DevToolsProviderOperation.md)                     | 领域到操作名的映射。                                                                                       |
| [DevToolsProviderResult](/api/rxio-devtools/type-aliases/DevToolsProviderResult.md)                           | 一次 provider 调用的结果。                                                                                 |
| [DevToolsProviderRuntime](/api/rxio-devtools/type-aliases/DevToolsProviderRuntime.md)                         | provider 运行时。                                                                                          |
| [DevToolsRxDB](/api/rxio-devtools/type-aliases/DevToolsRxDB.md)                                               | DevTools 实际使用的 RxDB 能力子集。                                                                        |
| [DevToolsSnapshotCaptureResult](/api/rxio-devtools/type-aliases/DevToolsSnapshotCaptureResult.md)             | 一次快照物化的结果。                                                                                       |
| [DevToolsSnapshotLockResult](/api/rxio-devtools/type-aliases/DevToolsSnapshotLockResult.md)                   | 一次锁内任务的结果。                                                                                       |
| [DevToolsSnapshotRecord](/api/rxio-devtools/type-aliases/DevToolsSnapshotRecord.md)                           | 快照的规范记录：`[side, logicalPath, id, size, contentVersion]`。                                          |
| [DevToolsSnapshotResult](/api/rxio-devtools/type-aliases/DevToolsSnapshotResult.md)                           | 一次快照请求的结果。                                                                                       |
| [DevToolsSnapshotSide](/api/rxio-devtools/type-aliases/DevToolsSnapshotSide.md)                               | 一条快照记录来自元数据还是文件本体。                                                                       |
| [DevToolsUnavailableReason](/api/rxio-devtools/type-aliases/DevToolsUnavailableReason.md)                     | provider 不可用的原因。                                                                                    |
| [DevToolsV2Direction](/api/rxio-devtools/type-aliases/DevToolsV2Direction.md)                                 | v2 帧的传输方向。                                                                                          |
| [DevToolsV2Message](/api/rxio-devtools/type-aliases/DevToolsV2Message.md)                                     | 全部 v2 消息的判别联合。                                                                                   |
| [DevToolsV2MessageType](/api/rxio-devtools/type-aliases/DevToolsV2MessageType.md)                             | v2 消息类型。                                                                                              |
| [DevToolsWireValue](/api/rxio-devtools/type-aliases/DevToolsWireValue.md)                                     | DevTools wire protocol 支持的带版本非 JSON 值。                                                            |
| [DisconnectMessage](/api/rxio-devtools/type-aliases/DisconnectMessage.md)                                     | 页面或 DevTools 发起的通信断开消息。                                                                       |
| [DisconnectStatus](/api/rxio-devtools/type-aliases/DisconnectStatus.md)                                       | RxDB 断开结果状态。                                                                                        |
| [GetEntityMetadataFn](/api/rxio-devtools/type-aliases/GetEntityMetadataFn.md)                                 | 实体元数据读取函数。                                                                                       |
| [MessageDirection](/api/rxio-devtools/type-aliases/MessageDirection.md)                                       | RxDB DevTools 消息方向。                                                                                   |
| [MessageOfType](/api/rxio-devtools/type-aliases/MessageOfType.md)                                             | 按消息类型取出对应的消息定义。                                                                             |
| [MessageType](/api/rxio-devtools/type-aliases/MessageType.md)                                                 | RxDB DevTools 消息类型。                                                                                   |

## Variables

| Variable                                                                                                                  | Description                                                                          |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [CONNECTOR\_MUTATION\_POLICY](/api/rxio-devtools/variables/CONNECTOR_MUTATION_POLICY.md)                                  | 页内 connector 的默认写入开关。                                                      |
| [DEVTOOLS\_BROWSER\_OPFS\_MAX\_TRANSFER\_BYTES](/api/rxio-devtools/variables/DEVTOOLS_BROWSER_OPFS_MAX_TRANSFER_BYTES.md) | 浏览器 OPFS 固定的 `maxTransferBytes`（50 MiB）。                                    |
| [DEVTOOLS\_BROWSER\_SETTINGS\_DESCRIPTOR](/api/rxio-devtools/variables/DEVTOOLS_BROWSER_SETTINGS_DESCRIPTOR.md)           | 浏览器 settings provider 的 descriptor。                                             |
| [DEVTOOLS\_CAPABILITIES](/api/rxio-devtools/variables/DEVTOOLS_CAPABILITIES.md)                                           | 全部 capability 档位，按权限从窄到宽。                                               |
| [DEVTOOLS\_CONTROL\_PLANE\_ERROR\_CODES](/api/rxio-devtools/variables/DEVTOOLS_CONTROL_PLANE_ERROR_CODES.md)              | 控制面错误码（恰好 12 个）。                                                         |
| [DEVTOOLS\_DEFAULT\_PAGE\_SIZE](/api/rxio-devtools/variables/DEVTOOLS_DEFAULT_PAGE_SIZE.md)                               | 分页默认页大小。                                                                     |
| [DEVTOOLS\_ENTITY\_ERROR\_CODES](/api/rxio-devtools/variables/DEVTOOLS_ENTITY_ERROR_CODES.md)                             | `ENTITY_DATA` 的结构化错误码。                                                       |
| [DEVTOOLS\_MAX\_CHUNK\_BYTES](/api/rxio-devtools/variables/DEVTOOLS_MAX_CHUNK_BYTES.md)                                   | 单个 chunk 解码后的最大字节数（256 KiB）。按**解码后**字节数计算，不是 base64 串长。 |
| [DEVTOOLS\_MAX\_ERROR\_MESSAGE\_LENGTH](/api/rxio-devtools/variables/DEVTOOLS_MAX_ERROR_MESSAGE_LENGTH.md)                | 对外错误 message 的最大字符数。                                                      |
| [DEVTOOLS\_MAX\_IDENTIFIER\_LENGTH](/api/rxio-devtools/variables/DEVTOOLS_MAX_IDENTIFIER_LENGTH.md)                       | `requestId` / `transferId` 的最大字符数。                                            |
| [DEVTOOLS\_MAX\_INFLIGHT\_REQUESTS](/api/rxio-devtools/variables/DEVTOOLS_MAX_INFLIGHT_REQUESTS.md)                       | 单 session 在途 request 上限。                                                       |
| [DEVTOOLS\_MAX\_INFLIGHT\_TRANSFERS](/api/rxio-devtools/variables/DEVTOOLS_MAX_INFLIGHT_TRANSFERS.md)                     | 单 session 在途 transfer 上限。                                                      |
| [DEVTOOLS\_MAX\_PAGE\_SIZE](/api/rxio-devtools/variables/DEVTOOLS_MAX_PAGE_SIZE.md)                                       | 分页最大页大小。                                                                     |
| [DEVTOOLS\_MAX\_PROTOCOL\_VERSION](/api/rxio-devtools/variables/DEVTOOLS_MAX_PROTOCOL_VERSION.md)                         | 协议版本号上界。                                                                     |
| [DEVTOOLS\_MAX\_REQUEST\_TOMBSTONES](/api/rxio-devtools/variables/DEVTOOLS_MAX_REQUEST_TOMBSTONES.md)                     | 单 session 终态 request ID 墓碑上限。                                                |
| [DEVTOOLS\_MAX\_SNAPSHOT\_BYTES](/api/rxio-devtools/variables/DEVTOOLS_MAX_SNAPSHOT_BYTES.md)                             | 单个 snapshot 的最大规范记录字节数（32 MiB）；不计 transport envelope。              |
| [DEVTOOLS\_MAX\_SNAPSHOT\_EPOCH\_RETRIES](/api/rxio-devtools/variables/DEVTOOLS_MAX_SNAPSHOT_EPOCH_RETRIES.md)            | snapshot 因 capture epoch 变化而重试的最大次数。                                     |
| [DEVTOOLS\_MAX\_SNAPSHOT\_RECORDS](/api/rxio-devtools/variables/DEVTOOLS_MAX_SNAPSHOT_RECORDS.md)                         | 单个 snapshot 的最大记录条数；超过立即报错，**不截断**。                             |
| [DEVTOOLS\_MAX\_SUPPORTED\_VERSIONS](/api/rxio-devtools/variables/DEVTOOLS_MAX_SUPPORTED_VERSIONS.md)                     | `PROTOCOL_HELLO.supportedVersions` 的最大长度。                                      |
| [DEVTOOLS\_MAX\_TRANSFER\_BYTES\_LIMIT](/api/rxio-devtools/variables/DEVTOOLS_MAX_TRANSFER_BYTES_LIMIT.md)                | `maxTransferBytes` 的绝对上界（1 GiB）。                                             |
| [DEVTOOLS\_MAX\_TRANSFER\_TOMBSTONES](/api/rxio-devtools/variables/DEVTOOLS_MAX_TRANSFER_TOMBSTONES.md)                   | 单 session 终态 transfer ID 墓碑上限。                                               |
| [DEVTOOLS\_MESSAGE\_REQUIRED\_CAPABILITY](/api/rxio-devtools/variables/DEVTOOLS_MESSAGE_REQUIRED_CAPABILITY.md)           | 每种消息类型所需的最低档位。                                                         |
| [DEVTOOLS\_MIN\_CHUNK\_BYTES](/api/rxio-devtools/variables/DEVTOOLS_MIN_CHUNK_BYTES.md)                                   | 单个 chunk 解码后的最小字节数；空 chunk 一律非法。                                   |
| [DEVTOOLS\_MIN\_PROTOCOL\_VERSION](/api/rxio-devtools/variables/DEVTOOLS_MIN_PROTOCOL_VERSION.md)                         | 协议版本号下界。                                                                     |
| [DEVTOOLS\_NEGOTIATION\_WINDOW\_MS](/api/rxio-devtools/variables/DEVTOOLS_NEGOTIATION_WINDOW_MS.md)                       | 版本决策窗口，单位毫秒。                                                             |
| [DEVTOOLS\_OPERATION\_REQUIRED\_CAPABILITY](/api/rxio-devtools/variables/DEVTOOLS_OPERATION_REQUIRED_CAPABILITY.md)       | 每个操作所需的最低档位。                                                             |
| [DEVTOOLS\_PLATFORM\_ERROR\_KEYS](/api/rxio-devtools/variables/DEVTOOLS_PLATFORM_ERROR_KEYS.md)                           | 本模块登记的全部平台错误码，按来源分组。                                             |
| [DEVTOOLS\_PROTOCOL\_VERSION](/api/rxio-devtools/variables/DEVTOOLS_PROTOCOL_VERSION.md)                                  | DevTools 页面协议版本，随不兼容的 envelope/载荷变更递增。                            |
| [DEVTOOLS\_PROTOCOL\_VERSION\_V2](/api/rxio-devtools/variables/DEVTOOLS_PROTOCOL_VERSION_V2.md)                           | v2 协议版本号。                                                                      |
| [DEVTOOLS\_PROVIDER\_DOMAINS](/api/rxio-devtools/variables/DEVTOOLS_PROVIDER_DOMAINS.md)                                  | provider 领域。                                                                      |
| [DEVTOOLS\_PROVIDER\_ERROR\_CODES](/api/rxio-devtools/variables/DEVTOOLS_PROVIDER_ERROR_CODES.md)                         | provider 数据面错误码（恰好 18 个）。                                                |
| [DEVTOOLS\_PROVIDER\_ERROR\_RETRYABLE](/api/rxio-devtools/variables/DEVTOOLS_PROVIDER_ERROR_RETRYABLE.md)                 | 每个 provider 错误码是否值得对端重试。                                               |
| [DEVTOOLS\_PROVIDER\_KINDS](/api/rxio-devtools/variables/DEVTOOLS_PROVIDER_KINDS.md)                                      | 每个领域允许的语义 kind。                                                            |
| [DEVTOOLS\_PROVIDER\_OPERATIONS](/api/rxio-devtools/variables/DEVTOOLS_PROVIDER_OPERATIONS.md)                            | 每个领域可声明的操作，**顺序即协议定义顺序**。                                       |
| [DEVTOOLS\_PROVIDER\_RUNTIMES](/api/rxio-devtools/variables/DEVTOOLS_PROVIDER_RUNTIMES.md)                                | provider 运行时；**只用于显示**，不得参与行为判定。                                  |
| [DEVTOOLS\_REQUEST\_TIMEOUT\_MS](/api/rxio-devtools/variables/DEVTOOLS_REQUEST_TIMEOUT_MS.md)                             | 非流式 request 的端到端时限，单位毫秒；从通过 guard 起算。                           |
| [DEVTOOLS\_SNAPSHOT\_CURSOR\_IDLE\_MS](/api/rxio-devtools/variables/DEVTOOLS_SNAPSHOT_CURSOR_IDLE_MS.md)                  | snapshot cursor 的无活动释放时限，单位毫秒。                                         |
| [DEVTOOLS\_SNAPSHOT\_TIMEOUT\_MS](/api/rxio-devtools/variables/DEVTOOLS_SNAPSHOT_TIMEOUT_MS.md)                           | snapshot 端到端时限，单位毫秒；覆盖等锁、物化、epoch 重试与资源登记。                |
| [DEVTOOLS\_TRANSFER\_IDLE\_TIMEOUT\_MS](/api/rxio-devtools/variables/DEVTOOLS_TRANSFER_IDLE_TIMEOUT_MS.md)                | transfer 的 idle 时限，单位毫秒。                                                    |
| [DEVTOOLS\_TRANSFER\_TOTAL\_TIMEOUT\_MS](/api/rxio-devtools/variables/DEVTOOLS_TRANSFER_TOTAL_TIMEOUT_MS.md)              | transfer 的总时长上限，单位毫秒；从 START 通过 guard 起算。                          |
| [DEVTOOLS\_UNAVAILABLE\_REASONS](/api/rxio-devtools/variables/DEVTOOLS_UNAVAILABLE_REASONS.md)                            | `kind: 'unavailable'` 时必须携带的共享 reason code。                                 |
| [DEVTOOLS\_V2\_MESSAGE\_DIRECTIONS](/api/rxio-devtools/variables/DEVTOOLS_V2_MESSAGE_DIRECTIONS.md)                       | 每种消息允许的方向；`'both'` 表示双向。                                              |
| [DEVTOOLS\_V2\_MESSAGE\_TYPES](/api/rxio-devtools/variables/DEVTOOLS_V2_MESSAGE_TYPES.md)                                 | v2 消息类型。                                                                        |
| [DEVTOOLS\_WIRE\_VERSION](/api/rxio-devtools/variables/DEVTOOLS_WIRE_VERSION.md)                                          | DevTools wire value 契约版本。                                                       |
| [RXIO\_DEVTOOLS\_MESSAGE](/api/rxio-devtools/variables/RXIO_DEVTOOLS_MESSAGE.md)                                          | RxDB DevTools 消息来源标识符。                                                       |
| [RXIO\_EVENT\_TYPES](/api/rxio-devtools/variables/RXIO_EVENT_TYPES.md)                                                    | 实际订阅的事件类型（RXIO\_EVENT\_SUBSCRIPTIONS 中值为 `true` 的键）。                |

## Functions

| Function                                                                                                           | Description                                                             |
| ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| [authorizeMessage](/api/rxio-devtools/functions/authorizeMessage.md)                                               | 判断一条消息类型在给定档位下是否可以收发。                              |
| [authorizeOperation](/api/rxio-devtools/functions/authorizeOperation.md)                                           | 对一次操作请求做三层授权。                                              |
| [createConnectorNegotiation](/api/rxio-devtools/functions/createConnectorNegotiation.md)                           | 创建 connector 侧协商机。                                               |
| [createConnectorProviders](/api/rxio-devtools/functions/createConnectorProviders.md)                               | 按本页实际具备的能力装配 provider 接缝。                                |
| [createDevToolsBrowserSettingsProvider](/api/rxio-devtools/functions/createDevToolsBrowserSettingsProvider.md)     | 建一个浏览器 `settings` provider。                                      |
| [createDevToolsConnectorEndpoint](/api/rxio-devtools/functions/createDevToolsConnectorEndpoint.md)                 | 创建 connector 侧 v2 端点。                                             |
| [createDevToolsDesktopSettingsDescriptor](/api/rxio-devtools/functions/createDevToolsDesktopSettingsDescriptor.md) | 桌面 settings provider 的 descriptor。                                  |
| [createDevToolsDesktopSettingsProvider](/api/rxio-devtools/functions/createDevToolsDesktopSettingsProvider.md)     | 建一个桌面 `settings` provider。                                        |
| [createDevToolsError](/api/rxio-devtools/functions/createDevToolsError.md)                                         | 创建对外错误 envelope。                                                 |
| [createDevToolsNativeFilesProvider](/api/rxio-devtools/functions/createDevToolsNativeFilesProvider.md)             | 建一个原生文件后端的 `files` provider。                                 |
| [createDevToolsNativeSnapshotSource](/api/rxio-devtools/functions/createDevToolsNativeSnapshotSource.md)           | 建一个原生宿主的快照物化来源。                                          |
| [createDevToolsOpfsFilesProvider](/api/rxio-devtools/functions/createDevToolsOpfsFilesProvider.md)                 | 建一个浏览器 OPFS 的 `files` provider。                                 |
| [createDevToolsPanelEndpoint](/api/rxio-devtools/functions/createDevToolsPanelEndpoint.md)                         | 创建 panel 侧数据面客户端。                                             |
| [createDevToolsReadOnlySettingsProvider](/api/rxio-devtools/functions/createDevToolsReadOnlySettingsProvider.md)   | 用给定 descriptor 建一个只读 `settings` provider。                      |
| [createDevToolsRxdbDatabaseProvider](/api/rxio-devtools/functions/createDevToolsRxdbDatabaseProvider.md)           | 建一个 RxDB `database` provider。                                       |
| [createDevToolsSnapshotStore](/api/rxio-devtools/functions/createDevToolsSnapshotStore.md)                         | 创建一个 session 级快照仓库。                                           |
| [createDevToolsV2Message](/api/rxio-devtools/functions/createDevToolsV2Message.md)                                 | 构造一条 v2 消息。                                                      |
| [createMessage](/api/rxio-devtools/functions/createMessage.md)                                                     | 创建 RxDB DevTools 消息。                                               |
| [createPanelNegotiation](/api/rxio-devtools/functions/createPanelNegotiation.md)                                   | 创建 panel 侧协商机。                                                   |
| [createProviderError](/api/rxio-devtools/functions/createProviderError.md)                                         | 按共享的可重试性表构造一个 provider 错误。                              |
| [createSessionId](/api/rxio-devtools/functions/createSessionId.md)                                                 | 生成 canonical UUID v4 作为 `sessionId`。                               |
| [createSystemClock](/api/rxio-devtools/functions/createSystemClock.md)                                             | 基于宿主 `Date.now` / `setTimeout` 的真实时钟。                         |
| [createWindowConnectorTransport](/api/rxio-devtools/functions/createWindowConnectorTransport.md)                   | 浏览器实现：window 总线 + MessageChannel 私有端口。                     |
| [decodeCanonicalBase64](/api/rxio-devtools/functions/decodeCanonicalBase64.md)                                     | 解码 RFC 4648 标准 base64，并要求输入是该字节序列的**规范**编码。       |
| [encodeCanonicalBase64](/api/rxio-devtools/functions/encodeCanonicalBase64.md)                                     | 把字节序列编码为 RFC 4648 标准 base64（带规范 padding）。               |
| [getDevToolsConnector](/api/rxio-devtools/functions/getDevToolsConnector.md)                                       | 获取或创建全局 RxDB DevTools 连接器。                                   |
| [isCanonicalUuidV4](/api/rxio-devtools/functions/isCanonicalUuidV4.md)                                             | 判断值是否为 canonical（小写、带连字符）UUID v4。                       |
| [isControlPlaneErrorCode](/api/rxio-devtools/functions/isControlPlaneErrorCode.md)                                 | 判断值是否为控制面错误码。                                              |
| [isDevToolsCapability](/api/rxio-devtools/functions/isDevToolsCapability.md)                                       | 判断值是否为合法的 capability 档位。                                    |
| [isDevToolsCommandMessage](/api/rxio-devtools/functions/isDevToolsCommandMessage.md)                               | 判断合法消息是否为允许进入页面处理器的命令。                            |
| [isDevToolsErrorPayload](/api/rxio-devtools/functions/isDevToolsErrorPayload.md)                                   | 判断值是否为合法的对外错误 envelope。                                   |
| [isDevToolsI18nSnapshot](/api/rxio-devtools/functions/isDevToolsI18nSnapshot.md)                                   | 校验来自调试信道的国际化快照。                                          |
| [isDevToolsIdentifier](/api/rxio-devtools/functions/isDevToolsIdentifier.md)                                       | 判断值是否为合法的 `requestId` / `transferId`。                         |
| [isDevToolsMessage](/api/rxio-devtools/functions/isDevToolsMessage.md)                                             | 严格校验消息 envelope、方向、已知类型和命令 payload。                   |
| [isDevToolsProviderDescriptor](/api/rxio-devtools/functions/isDevToolsProviderDescriptor.md)                       | 判断值是否为合法的 provider descriptor。                                |
| [isDevToolsProviderDescriptorSet](/api/rxio-devtools/functions/isDevToolsProviderDescriptorSet.md)                 | 判断值是否为合法的 descriptor 集合：每个领域最多一份。                  |
| [isDevToolsProviderDomain](/api/rxio-devtools/functions/isDevToolsProviderDomain.md)                               | 判断值是否为已知的 provider 领域。                                      |
| [isDevToolsV2Envelope](/api/rxio-devtools/functions/isDevToolsV2Envelope.md)                                       | 宽外层 guard：判断值是否为一条 v2 消息的外壳，**不校验 payload**。      |
| [isDevToolsV2Message](/api/rxio-devtools/functions/isDevToolsV2Message.md)                                         | 严内层 guard：判断值是否为一条完全合法的 v2 消息。                      |
| [isMaxTransferBytes](/api/rxio-devtools/functions/isMaxTransferBytes.md)                                           | 判断值是否为合法的 `maxTransferBytes`（0～1 GiB 的非负 safe integer）。 |
| [isMutatingOperation](/api/rxio-devtools/functions/isMutatingOperation.md)                                         | 判断一个操作是否会改变持久状态。                                        |
| [isPageSize](/api/rxio-devtools/functions/isPageSize.md)                                                           | 判断值是否为合法的 `pageSize`（1～500）。                               |
| [isProviderErrorCode](/api/rxio-devtools/functions/isProviderErrorCode.md)                                         | 判断值是否为 provider 错误码。                                          |
| [isRedactedErrorMessage](/api/rxio-devtools/functions/isRedactedErrorMessage.md)                                   | 判断值是否为符合脱敏要求的错误说明。                                    |
| [isSupportedVersionList](/api/rxio-devtools/functions/isSupportedVersionList.md)                                   | 判断值是否为合法的 `PROTOCOL_HELLO.supportedVersions`。                 |
| [isValidPathSegment](/api/rxio-devtools/functions/isValidPathSegment.md)                                           | 判断一个路径段是否合法。                                                |
| [isWithinTransferLimit](/api/rxio-devtools/functions/isWithinTransferLimit.md)                                     | 判断声明的总字节数是否在协商上限之内。                                  |
| [joinLogicalPath](/api/rxio-devtools/functions/joinLogicalPath.md)                                                 | 把已校验的段拼回逻辑路径。                                              |
| [mapPlatformError](/api/rxio-devtools/functions/mapPlatformError.md)                                               | 把一个平台异常映射成 provider 错误载荷。                                |
| [parseLogicalPath](/api/rxio-devtools/functions/parseLogicalPath.md)                                               | 把 wire 上的路径切成已校验的段。                                        |
| [resetDevToolsConnector](/api/rxio-devtools/functions/resetDevToolsConnector.md)                                   | 重置全局 RxDB DevTools 连接器。                                         |
| [resolveBrowserOpfsRoot](/api/rxio-devtools/functions/resolveBrowserOpfsRoot.md)                                   | 探测本页是否具备 OPFS。                                                 |
| [resolveNegotiatedTransferLimit](/api/rxio-devtools/functions/resolveNegotiatedTransferLimit.md)                   | 协商出实际生效的 transfer 上限。                                        |
| [satisfiesCapability](/api/rxio-devtools/functions/satisfiesCapability.md)                                         | 判断实际档位是否达到所需档位。                                          |
| [saveFileThroughPage](/api/rxio-devtools/functions/saveFileThroughPage.md)                                         | 用页面自己的下载路径保存一个文件。                                      |
| [serialize](/api/rxio-devtools/functions/serialize.md)                                                             | 序列化 RxDB 事件                                                        |
| [serializeDevToolsValue](/api/rxio-devtools/functions/serializeDevToolsValue.md)                                   | 将运行时值转换为脱离原对象且 JSON 安全的 DevTools wire 值。             |
| [snapshotRecordBytes](/api/rxio-devtools/functions/snapshotRecordBytes.md)                                         | 一条规范记录的字节数。                                                  |
| [splitLogicalPath](/api/rxio-devtools/functions/splitLogicalPath.md)                                               | 把路径拆成「父目录段 + 末段」。                                         |
| [totalSnapshotBytes](/api/rxio-devtools/functions/totalSnapshotBytes.md)                                           | 一批规范记录的字节总量。                                                |
