# SqliteRestoreOptions

Defined in: [rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts:62](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts#L62)

SQLite 恢复选项。

## Extends

- [`RxDBRestoreOptions`](/api/rx/interfaces/RxDBRestoreOptions.md)

## Properties

### onStage? \{#onstage\}

```ts
readonly onStage?: (stage) => void | Promise<void>;
```

Defined in: [rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts:71](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts#L71)

阶段回调，会被 `await`。

#### Parameters

| Parameter | Type                                                                                   |
| --------- | -------------------------------------------------------------------------------------- |
| `stage`   | [`SqliteRestoreStage`](/api/rx-adapter-sqlite-core/type-aliases/SqliteRestoreStage.md) |

#### Returns

`void` \| `Promise`&lt;`void`&gt;

#### Remarks

用于进度展示与崩溃注入测试；回调抛错等同恢复失败，会走完整的失败清理。

---

### signal? \{#signal\}

```ts
readonly signal?: AbortSignal;
```

Defined in: [rx/dist/backup/backup.interface.d.ts:137](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/backup/backup.interface.d.ts#L137)

在成功提交边界之前取消。

#### Inherited from

[`RxDBRestoreOptions`](/api/rx/interfaces/RxDBRestoreOptions.md).[`signal`](/api/rx/interfaces/RxDBRestoreOptions.md#signal)

---

### sourceAdapterName? \{#sourceadaptername\}

```ts
readonly sourceAdapterName?: string;
```

Defined in: [rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts:64](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts#L64)

允许一个已知的 SQLite 源适配器名。默认仅接受目标同名适配器；其余兼容性校验不变。
