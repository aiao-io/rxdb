# dueStatus()

```ts
function dueStatus(dueDate, today): DueStatus | null;
```

Defined in: [rxio-plugin-board/src/due-status.ts:14](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/due-status.ts#L14)

截止日相对本地今天的状态；没有截止日返回 `null`。

## Parameters

| Parameter | Type               |
| --------- | ------------------ |
| `dueDate` | `string` \| `null` |
| `today`   | `string`           |

## Returns

[`DueStatus`](/api/rxio-plugin-board/type-aliases/DueStatus.md) \| `null`
