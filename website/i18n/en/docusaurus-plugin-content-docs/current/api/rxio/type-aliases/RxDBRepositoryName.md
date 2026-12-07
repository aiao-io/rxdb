# RxDBRepositoryName

```ts
type RxDBRepositoryName = keyof RxDBRepositories | (string & object);
```

Defined in: [rxio/src/rxio-adapter.ts:1293](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L1293)

门面仓储名称

## Remarks

`(string & {})` 那一支让未注册类型的门面名照样传得进 `@Entity({ repository })`，
同时保留 [RxDBRepositories](/api/rxio/interfaces/RxDBRepositories.md) 已注册键的自动补全。

类型放宽**不代表**运行期放宽：名字没经 `RxDB.repository()` 登记过，
`EntityManager.init()` 仍按 `Repository '<name>' not found for entity '<entity>'` 抛错。
