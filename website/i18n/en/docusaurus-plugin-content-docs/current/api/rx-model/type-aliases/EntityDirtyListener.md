# EntityDirtyListener

```ts
type EntityDirtyListener = (dirty) => void;
```

Defined in: [packages/rx-model/src/entity-form/dirty-tracker.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-form/dirty-tracker.ts#L12)

未保存输入状态的监听：`dirty` 为 true 表示有未保存输入。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `dirty`   | `boolean` |

## Returns

`void`
