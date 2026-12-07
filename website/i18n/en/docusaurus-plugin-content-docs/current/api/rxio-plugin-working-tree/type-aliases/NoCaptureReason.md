# NoCaptureReason

```ts
type NoCaptureReason =
  'untracked_target' | 'no_net_change' | 'domain_managed' | 'system_target' | 'capability_disabled';
```

Defined in: [rxio-plugin-working-tree/src/working-tree/write-entry-matrix.ts:112](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/write-entry-matrix.ts#L112)

放行但不产生单元的理由；每一条对应矩阵里一组不同的行。
