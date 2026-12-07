# scopedIdentityKind()

```ts
function scopedIdentityKind(identity): ScopedIdentityKind;
```

Defined in: [rxio-plugin-sync/src/scoped-sync.ts:270](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-sync/src/scoped-sync.ts#L270)

身份的种类

## Parameters

| Parameter  | Type                                                   | Description |
| ---------- | ------------------------------------------------------ | ----------- |
| `identity` | [`RxDBIdentity`](/api/rxio/interfaces/RxDBIdentity.md) | 调用者身份  |

## Returns

[`ScopedIdentityKind`](/api/rxio-plugin-sync/type-aliases/ScopedIdentityKind.md)

subject 为 `RXIO_ANONYMOUS_SUBJECT` 时是 `anon`，否则是 `user`
