# ColdReplaySnapshot

```ts
type ColdReplaySnapshot = readonly ColdReplayRow[];
```

Defined in: [rxio-plugin-working-tree/src/working-tree/cold-replay.ts:54](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/cold-replay.ts#L54)

一组业务数据行

## Remarks

数组顺序**不是**契约的一部分：每个身份至多一行，比对按身份进行。
