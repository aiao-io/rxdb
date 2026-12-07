# dueStatus()

```ts
function dueStatus(dueDate, today): DueStatus | null;
```

Defined in: [rxio-plugin-board/src/due-status.ts:14](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/due-status.ts#L14)

截止日相对本地今天的状态；没有截止日返回 `null`。

## Parameters

| Parameter | Type               |
| --------- | ------------------ |
| `dueDate` | `string` \| `null` |
| `today`   | `string`           |

## Returns

[`DueStatus`](/api/rxio-plugin-board/type-aliases/DueStatus.md) \| `null`
