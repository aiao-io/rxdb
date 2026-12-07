# EntityOperation

```ts
type EntityOperation = 'create' | 'update' | 'delete';
```

Defined in: [rxio/src/entity/entity-options.interface.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-options.interface.ts#L42)

受权限约束的写操作

## Remarks

只有这三种：读不在模型里——本地库的读权限没有可执行的意义，数据已经在用户手里了。
