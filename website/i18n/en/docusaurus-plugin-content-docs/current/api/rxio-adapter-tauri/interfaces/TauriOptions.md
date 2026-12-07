# TauriOptions

Defined in: [rxio-adapter-tauri/src/tauri-options.interface.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-tauri/src/tauri-options.interface.ts#L23)

Tauri 适配器选项。

## Remarks

与共享的 [DesktopOptions](/api/rxio-adapter-tauri/interfaces/DesktopOptions.md) 只差一处：`transport` 是**必填**的。

Electron 侧可以省略它，因为 preload 用 `contextBridge` 把传输层挂在了 renderer 的全局键上，
适配器自己去取即可。Tauri 没有 preload 这一层——`invoke` / `listen` 是 renderer 直接 import
的模块，那个全局键**永远不会**存在。若沿用可选签名，省略它的代价是运行期一句
`host_unavailable`，而且要等到第一次查询才炸；写成必填，同一个错误在编译期就现形。

显式注入还有第二个理由：US-505 要求 SQLite 与文件两族请求共用**同一条** transport，
这样 host 侧的会话表才知道它们本属同一个窗口。适配器自建一条就没得共用了。

## Extends

- `Omit`&lt;[`DesktopOptions`](/api/rxio-adapter-tauri/interfaces/DesktopOptions.md), `"transport"`&gt;

## Properties

### batchTimeout? \{#batchtimeout\}

```ts
batchTimeout?: number;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-options.interface.d.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-options.interface.d.ts#L38)

变更事件的防抖窗口（毫秒），省略时用 host 的默认值。

#### Remarks

与 wasm 适配器的同名选项同义：窗口内的连续写入合并成一次派发。
调小它降低响应延迟，调大它减少唤醒次数；无论怎么配，一批最多攒 `MAX_BATCH_WAIT_MS`。

#### Inherited from

[`DesktopOptions`](/api/rxio-adapter-tauri/interfaces/DesktopOptions.md).[`batchTimeout`](/api/rxio-adapter-tauri/interfaces/DesktopOptions.md#batchtimeout)

---

### databaseName? \{#databasename\}

```ts
databaseName?: string;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-options.interface.d.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-options.interface.d.ts#L30)

覆盖逻辑数据库名。

#### Remarks

省略时按 `${rxdb.config.dbName}${DEFAULT_DATABASE_SUFFIX}` 推导。
它是**应用作用域内的逻辑名**，不是路径；物理位置只有 host 知道（AC#3）。
接管一个已存在的库、或多个 RxDB 实例要共用同一个文件时才需要显式指定。

#### Inherited from

[`DesktopOptions`](/api/rxio-adapter-tauri/interfaces/DesktopOptions.md).[`databaseName`](/api/rxio-adapter-tauri/interfaces/DesktopOptions.md#databasename)

---

### repositories? \{#repositories\}

```ts
repositories?: Record<string, AdapterRepositoryConstructor<RxDBAdapterSqliteBase>>;
```

Defined in: [rxio-adapter-sqlite-core/dist/sqlite-core.types.d.ts:92](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/sqlite-core.types.d.ts#L92)

#### Inherited from

[`DesktopOptions`](/api/rxio-adapter-tauri/interfaces/DesktopOptions.md).[`repositories`](/api/rxio-adapter-tauri/interfaces/DesktopOptions.md#repositories)

---

### transport \{#transport\}

```ts
readonly transport: DesktopHostTransport;
```

Defined in: [rxio-adapter-tauri/src/tauri-options.interface.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-tauri/src/tauri-options.interface.ts#L30)

与 Rust 宿主通信的传输层，通常由 [createTauriHostTransport](/api/rxio-adapter-tauri/functions/createTauriHostTransport.md) 建。

#### Remarks

包本身不依赖 `@tauri-apps/api`：`invoke` / `listen` 由应用注入，包保持运行时无关。
