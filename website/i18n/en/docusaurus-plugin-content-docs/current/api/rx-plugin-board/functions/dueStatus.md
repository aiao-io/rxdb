# dueStatus()

```ts
function dueStatus(dueDate, today): DueStatus | null;
```

Defined in: [packages/rx-plugin-board/src/due-status.ts:14](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/due-status.ts#L14)

截止日相对本地今天的状态；没有截止日返回 `null`。

## Parameters

| Parameter | Type               |
| --------- | ------------------ |
| `dueDate` | `string` \| `null` |
| `today`   | `string`           |

## Returns

[`DueStatus`](/api/rx-plugin-board/type-aliases/DueStatus.md) \| `null`
