# NoCaptureReason

```ts
type NoCaptureReason =
  'untracked_target' | 'no_net_change' | 'domain_managed' | 'system_target' | 'capability_disabled';
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/write-entry-matrix.ts:112](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/write-entry-matrix.ts#L112)

放行但不产生单元的理由；每一条对应矩阵里一组不同的行。
