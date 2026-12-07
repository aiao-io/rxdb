# getRxDBIdentityDatabaseName()

```ts
function getRxDBIdentityDatabaseName(baseName, identity): string;
```

Defined in: [rxio/src/system/identity-binding.ts:145](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/identity-binding.ts#L145)

按身份算本地库名

## Parameters

| Parameter  | Type                                                   | Description                        |
| ---------- | ------------------------------------------------------ | ---------------------------------- |
| `baseName` | `string`                                               | 应用自己的库名（用户可读的逻辑名） |
| `identity` | [`RxDBIdentity`](/api/rxio/interfaces/RxDBIdentity.md) | 应用声明的身份                     |

## Returns

`string`

`<baseName>-<身份键前 16 位>`：同一个身份恒得同一个名字，不同身份或不同后端互不相同，名字里不含用户 id 原文

## Throws

[RxDBError](/api/rxio/classes/RxDBError.md) 基础名为空，或身份声明不合法

## Remarks

名字比基础名多 17 个字节。wa-sqlite 内置 VFS 的库名（含 `@0_1` 后缀）上限 49 字节，所以基础名要留在 28 字节以内。

## Example

```ts
const identity = { scope: new URL(supabaseUrl).origin, subject: session?.user.id ?? RXIO_ANONYMOUS_SUBJECT };
const rxdb = new RxDB({
  dbName: getRxDBIdentityDatabaseName('todo', identity),
  identity,
  entities: [Todo],
  sync: `{ type: SyncType.Full, local: { adapter: 'wa-sqlite' }, remote: { adapter: 'supabase' } }`
});
```
