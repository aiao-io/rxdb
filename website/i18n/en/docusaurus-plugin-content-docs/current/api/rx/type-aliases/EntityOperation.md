# EntityOperation

```ts
type EntityOperation = 'create' | 'update' | 'delete';
```

Defined in: [rx/src/entity/entity-options.interface.ts:42](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/entity-options.interface.ts#L42)

受权限约束的写操作

## Remarks

只有这三种：读不在模型里——本地库的读权限没有可执行的意义，数据已经在用户手里了。
