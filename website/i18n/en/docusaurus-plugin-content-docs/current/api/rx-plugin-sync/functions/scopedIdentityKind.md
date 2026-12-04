# scopedIdentityKind()

```ts
function scopedIdentityKind(identity): ScopedIdentityKind;
```

Defined in: [rx-plugin-sync/src/scoped-sync.ts:270](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-plugin-sync/src/scoped-sync.ts#L270)

身份的种类

## Parameters

| Parameter  | Type                                                 | Description |
| ---------- | ---------------------------------------------------- | ----------- |
| `identity` | [`RxDBIdentity`](/api/rx/interfaces/RxDBIdentity.md) | 调用者身份  |

## Returns

[`ScopedIdentityKind`](/api/rx-plugin-sync/type-aliases/ScopedIdentityKind.md)

subject 为 `RX_ANONYMOUS_SUBJECT` 时是 `anon`，否则是 `user`
