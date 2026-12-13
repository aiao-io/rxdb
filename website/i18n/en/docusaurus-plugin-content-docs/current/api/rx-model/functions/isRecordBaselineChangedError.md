# isRecordBaselineChangedError()

```ts
function isRecordBaselineChangedError(error): error is WorkingTreeRecordBaselineChangedError;
```

Defined in: [packages/rx-model/src/entity-detail/write-conflict.ts:124](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-detail/write-conflict.ts#L124)

是不是能力插件的「记录基线已变」

## Parameters

| Parameter | Type      | Description    |
| --------- | --------- | -------------- |
| `error`   | `unknown` | 保存抛出的错误 |

## Returns

`error is WorkingTreeRecordBaselineChangedError`
