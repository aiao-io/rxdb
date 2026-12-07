# PGliteRestoreOptions

Defined in: [rxio-adapter-pglite/src/backup/restore-pglite-database.ts:65](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/backup/restore-pglite-database.ts#L65)

PGlite 恢复选项。

## Extends

- [`RxDBRestoreOptions`](/api/rxio/interfaces/RxDBRestoreOptions.md)

## Properties

### onStage? \{#onstage\}

```ts
readonly onStage?: (stage) => void | Promise<void>;
```

Defined in: [rxio-adapter-pglite/src/backup/restore-pglite-database.ts:72](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/backup/restore-pglite-database.ts#L72)

阶段回调，会被 `await`。

#### Parameters

| Parameter | Type                                                                                |
| --------- | ----------------------------------------------------------------------------------- |
| `stage`   | [`PGliteRestoreStage`](/api/rxio-adapter-pglite/type-aliases/PGliteRestoreStage.md) |

#### Returns

`void` \| `Promise`&lt;`void`&gt;

#### Remarks

用于进度展示与崩溃注入测试；回调抛错等同恢复失败，会走完整的失败清理。

---

### signal? \{#signal\}

```ts
readonly signal?: AbortSignal;
```

Defined in: [rxio/dist/backup/backup.interface.d.ts:137](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/backup/backup.interface.d.ts#L137)

在成功提交边界之前取消。

#### Inherited from

[`RxDBRestoreOptions`](/api/rxio/interfaces/RxDBRestoreOptions.md).[`signal`](/api/rxio/interfaces/RxDBRestoreOptions.md#signal)
