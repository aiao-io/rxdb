# PasswordHasher

Defined in: [widgets/lock.ts:5](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/widgets/lock.ts#L5)

密码哈希。

## Methods

### hash() \{#hash\}

```ts
hash(password, salt): Promise<string>;
```

Defined in: [widgets/lock.ts:12](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/widgets/lock.ts#L12)

对密码加盐哈希。

#### Parameters

| Parameter  | Type     | Description      |
| ---------- | -------- | ---------------- |
| `password` | `string` | 明文。           |
| `salt`     | `string` | 盐（十六进制）。 |

#### Returns

`Promise`&lt;`string`&gt;

哈希（十六进制）。
