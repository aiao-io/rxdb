# BoardShellOptions

Defined in: [rxio-plugin-board/src/board-shell.ts:94](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-shell.ts#L94)

[BoardShellController](/api/rxio-plugin-board/classes/BoardShellController.md) 的宿主配置。

## Properties

### adapterName \{#adaptername\}

```ts
readonly adapterName: string;
```

Defined in: [rxio-plugin-board/src/board-shell.ts:102](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-shell.ts#L102)

本地适配器名（`rxdb.adapter(name, …)` 注册的那个）。

---

### createRxdb \{#createrxdb\}

```ts
readonly createRxdb: (dbName) => RxDB;
```

Defined in: [rxio-plugin-board/src/board-shell.ts:100](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-shell.ts#L100)

按库名建一个**尚未连接**的看板实例：实体、插件与名为 [BoardShellOptions.adapterName](#adaptername) 的本地适配器由宿主装好，
库名由外壳分配。适配器须支持备份 / 恢复（[BoardBackupAdapter](/api/rxio-plugin-board/interfaces/BoardBackupAdapter.md)）；首轮支持组合是 sqlite-wasm 主线程
`vfs: 'idb'`（US-537）。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbName`  | `string` |

#### Returns

[`RxDB`](/api/rxio/classes/RxDB.md)

---

### onRxdbActivated? \{#onrxdbactivated\}

```ts
readonly onRxdbActivated?: (rxdb) => void;
```

Defined in: [rxio-plugin-board/src/board-shell.ts:106](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-shell.ts#L106)

活动看板切换完成后的宿主回调；备份与清理使用的临时实例不会触发。

#### Parameters

| Parameter | Type                                |
| --------- | ----------------------------------- |
| `rxdb`    | [`RxDB`](/api/rxio/classes/RxDB.md) |

#### Returns

`void`

---

### runtime? \{#runtime\}

```ts
readonly runtime?: BoardShellRuntime;
```

Defined in: [rxio-plugin-board/src/board-shell.ts:108](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-shell.ts#L108)

浏览器能力（默认 [browserBoardShellRuntime](/api/rxio-plugin-board/functions/browserBoardShellRuntime.md)）。

---

### seed? \{#seed\}

```ts
readonly seed?: (rxdb) => Promise<void>;
```

Defined in: [rxio-plugin-board/src/board-shell.ts:104](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-shell.ts#L104)

演示数据装载函数（如 `seedReleaseBoardDataset`）；不传则不提供演示数据入口。

#### Parameters

| Parameter | Type                                |
| --------- | ----------------------------------- |
| `rxdb`    | [`RxDB`](/api/rxio/classes/RxDB.md) |

#### Returns

`Promise`&lt;`void`&gt;
