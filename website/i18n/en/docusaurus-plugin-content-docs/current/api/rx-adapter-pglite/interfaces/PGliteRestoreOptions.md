# PGliteRestoreOptions

Defined in: [packages/rx-adapter-pglite/src/backup/restore-pglite-database.ts:68](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/backup/restore-pglite-database.ts#L68)

PGlite 恢复选项。

## Extends

- [`AiaoRxRestoreOptions`](/api/rx/interfaces/AiaoRxRestoreOptions.md)

## Properties

### onStage? \{#onstage\}

```ts
readonly onStage?: (stage) => void | Promise<void>;
```

Defined in: [packages/rx-adapter-pglite/src/backup/restore-pglite-database.ts:75](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/backup/restore-pglite-database.ts#L75)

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

Defined in: packages/rx/dist/backup/backup.interface.d.ts:139

在成功提交边界之前取消。

#### Inherited from

[`AiaoRxRestoreOptions`](/api/rx/interfaces/AiaoRxRestoreOptions.md).[`signal`](/api/rx/interfaces/AiaoRxRestoreOptions.md#signal)
