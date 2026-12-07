# scopedIdentityKind()

```ts
function scopedIdentityKind(identity): ScopedIdentityKind;
```

Defined in: [rxio-plugin-sync/src/scoped-sync.ts:270](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/scoped-sync.ts#L270)

身份的种类

## Parameters

| Parameter  | Type                                                   | Description |
| ---------- | ------------------------------------------------------ | ----------- |
| `identity` | [`RxDBIdentity`](/api/rxio/interfaces/RxDBIdentity.md) | 调用者身份  |

## Returns

[`ScopedIdentityKind`](/api/rxio-plugin-sync/type-aliases/ScopedIdentityKind.md)

subject 为 `RXIO_ANONYMOUS_SUBJECT` 时是 `anon`，否则是 `user`
