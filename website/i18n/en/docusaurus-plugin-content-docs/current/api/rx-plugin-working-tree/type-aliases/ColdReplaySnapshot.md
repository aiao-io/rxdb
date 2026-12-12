# ColdReplaySnapshot

```ts
type ColdReplaySnapshot = readonly ColdReplayRow[];
```

Defined in: [rx-plugin-working-tree/src/working-tree/cold-replay.ts:54](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-working-tree/src/working-tree/cold-replay.ts#L54)

一组业务数据行

## Remarks

数组顺序**不是**契约的一部分：每个身份至多一行，比对按身份进行。
