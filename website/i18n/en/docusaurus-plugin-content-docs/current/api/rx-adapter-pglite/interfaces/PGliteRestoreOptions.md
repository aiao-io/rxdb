# PGliteRestoreOptions

Defined in: [rx-adapter-pglite/src/backup/restore-pglite-database.ts:66](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-adapter-pglite/src/backup/restore-pglite-database.ts#L66)

PGlite 恢复选项。

## Extends

- [`RxDBRestoreOptions`](/api/rx/interfaces/RxDBRestoreOptions.md)

## Properties

### onStage? \{#onstage\}

```ts
readonly onStage?: (stage) => void | Promise<void>;
```

Defined in: [rx-adapter-pglite/src/backup/restore-pglite-database.ts:73](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-adapter-pglite/src/backup/restore-pglite-database.ts#L73)

阶段回调，会被 `await`。

#### Parameters

| Parameter | Type                                                                              |
| --------- | --------------------------------------------------------------------------------- |
| `stage`   | [`PGliteRestoreStage`](/api/rx-adapter-pglite/type-aliases/PGliteRestoreStage.md) |

#### Returns

`void` \| `Promise`&lt;`void`&gt;

#### Remarks

用于进度展示与崩溃注入测试；回调抛错等同恢复失败，会走完整的失败清理。

---

### signal? \{#signal\}

```ts
readonly signal?: AbortSignal;
```

Defined in: packages/rx/dist/backup/backup.interface.d.ts:137

在成功提交边界之前取消。

#### Inherited from

[`RxDBRestoreOptions`](/api/rx/interfaces/RxDBRestoreOptions.md).[`signal`](/api/rx/interfaces/RxDBRestoreOptions.md#signal)
