# countRxDBChangeRecords()

```ts
function countRxDBChangeRecords<W>(count, where): Promise<number>;
```

Defined in: [rxio/src/sync-contract/change-records.ts:44](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/change-records.ts#L44)

数变更日志里的记录：同一事务里的变更算一条，不在事务里的变更各算一条。

## Type Parameters

| Type Parameter                                                                                             |
| ---------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-w"></a> `W` _extends_ [`RxDBChangeWhere`](/api/rxio/type-aliases/RxDBChangeWhere.md) |

## Parameters

| Parameter | Type                                                                          | Description    |
| --------- | ----------------------------------------------------------------------------- | -------------- |
| `count`   | [`RxDBChangeCounter`](/api/rxio/type-aliases/RxDBChangeCounter.md)&lt;`W`&gt; | 按条件数变更行 |
| `where`   | `W`                                                                           | 要数的那批变更 |

## Returns

`Promise`&lt;`number`&gt;

记录条数

## Throws

透传 `count` 的错误

## Remarks

一次 `saveMany()` 在一个事务里落库，操作历史里是一条「事务: 创建10条」，待推数也按这个口径：
批量添加 10 条是 1 条记录。分组计数会把 `transactionId` 为空的行并成一组，所以分两次数。

## Example

```ts
const repository = rxdb.entityManager.getRepository(RxDBChange);
const records = await countRxDBChangeRecords(options => firstValueFrom(repository.count(options)), {
  combinator: 'and',
  rules: [{ field: 'remoteId', operator: '=', value: null }]
});
```
