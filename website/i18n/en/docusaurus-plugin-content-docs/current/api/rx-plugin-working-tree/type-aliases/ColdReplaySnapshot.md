# ColdReplaySnapshot

```ts
type ColdReplaySnapshot = readonly ColdReplayRow[];
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/cold-replay.ts:54](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/cold-replay.ts#L54)

一组业务数据行

## Remarks

数组顺序**不是**契约的一部分：每个身份至多一行，比对按身份进行。
