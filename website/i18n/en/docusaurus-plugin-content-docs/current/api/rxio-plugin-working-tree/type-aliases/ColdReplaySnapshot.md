# ColdReplaySnapshot

```ts
type ColdReplaySnapshot = readonly ColdReplayRow[];
```

Defined in: [rxio-plugin-working-tree/src/working-tree/cold-replay.ts:54](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/cold-replay.ts#L54)

一组业务数据行

## Remarks

数组顺序**不是**契约的一部分：每个身份至多一行，比对按身份进行。
