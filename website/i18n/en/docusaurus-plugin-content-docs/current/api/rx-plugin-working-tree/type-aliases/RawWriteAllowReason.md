# RawWriteAllowReason

```ts
type RawWriteAllowReason = 
  | "capability_disabled"
  | "not_a_write"
  | "untracked_only"
  | "out_of_domain";
```

Defined in: [rx-plugin-working-tree/src/working-tree/raw-write-judgment.ts:62](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-working-tree/src/working-tree/raw-write-judgment.ts#L62)

放行的理由；每一条对应四步里的一步。
