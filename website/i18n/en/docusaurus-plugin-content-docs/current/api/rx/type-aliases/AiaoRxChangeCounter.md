---
sidebar_label: 'AiaoRxChangeCounter⟨W⟩'
---

# AiaoRxChangeCounter`<W>`

```ts
type AiaoRxChangeCounter<W> = (options) => Promise<number>;
```

Defined in: [packages/rx/src/sync-contract/change-records.ts:18](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/change-records.ts#L18)

按条件数变更行。

## Type Parameters

| Type Parameter                                                                                               |
| ------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-w"></a> `W` _extends_ [`AiaoRxChangeWhere`](/api/rx/type-aliases/AiaoRxChangeWhere.md) |

## Parameters

| Parameter          | Type                                        |
| ------------------ | ------------------------------------------- |
| `options`          | \{ `groupBy?`: `string`[]; `where`: `W`; \} |
| `options.groupBy?` | `string`[]                                  |
| `options.where`    | `W`                                         |

## Returns

`Promise`&lt;`number`&gt;

## Remarks

实体仓储的 `count()` 是活查询（`Observable`），适配器仓储的是 `Promise`，调用方各自包成这个形状交进来。
分组计数（`groupBy`）返回分组个数，由本地适配器执行。
