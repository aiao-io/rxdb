# identityFingerprint()

```ts
function identityFingerprint(identity): string;
```

Defined in: [rxio-plugin-sync/src/scoped-sync.ts:307](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-sync/src/scoped-sync.ts#L307)

身份指纹：对「后端标识 + 身份」取 SHA-256

## Parameters

| Parameter  | Type                                                   | Description |
| ---------- | ------------------------------------------------------ | ----------- |
| `identity` | [`RxDBIdentity`](/api/rxio/interfaces/RxDBIdentity.md) | 调用者身份  |

## Returns

`string`

64 位小写十六进制，与核心算的身份键同一算法；不含 subject 原文
