# PasswordHasher

Defined in: [rx-admin/src/widgets/lock.ts:5](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/widgets/lock.ts#L5)

密码哈希。

## Methods

### hash() \{#hash\}

```ts
hash(password, salt): Promise<string>;
```

Defined in: [rx-admin/src/widgets/lock.ts:12](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/widgets/lock.ts#L12)

对密码加盐哈希。

#### Parameters

| Parameter  | Type     | Description      |
| ---------- | -------- | ---------------- |
| `password` | `string` | 明文。           |
| `salt`     | `string` | 盐（十六进制）。 |

#### Returns

`Promise`&lt;`string`&gt;

哈希（十六进制）。
