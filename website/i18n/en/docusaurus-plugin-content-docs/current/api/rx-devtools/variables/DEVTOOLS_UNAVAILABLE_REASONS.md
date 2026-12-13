# DEVTOOLS_UNAVAILABLE_REASONS

```ts
const DEVTOOLS_UNAVAILABLE_REASONS: readonly [
  'not_configured',
  'permission_denied',
  'runtime_unsupported',
  'initialization_failed'
];
```

Defined in: [packages/rx-devtools/src/provider/descriptor.ts:67](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/provider/descriptor.ts#L67)

`kind: 'unavailable'` 时必须携带的共享 reason code。

## Remarks

共享而不是各端自定义文案：panel 要按 reason 决定提示语与是否给出重试入口，
自由文本会让这个分支变成字符串匹配。
