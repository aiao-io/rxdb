# identityFingerprint()

```ts
function identityFingerprint(identity): string;
```

Defined in: [rxio-plugin-sync/src/scoped-sync.ts:307](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/scoped-sync.ts#L307)

身份指纹：对「后端标识 + 身份」取 SHA-256

## Parameters

| Parameter  | Type                                                   | Description |
| ---------- | ------------------------------------------------------ | ----------- |
| `identity` | [`RxDBIdentity`](/api/rxio/interfaces/RxDBIdentity.md) | 调用者身份  |

## Returns

`string`

64 位小写十六进制，与核心算的身份键同一算法；不含 subject 原文
