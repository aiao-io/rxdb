# EntityOperation

```ts
type EntityOperation = 'create' | 'update' | 'delete';
```

Defined in: [packages/rx/src/entity/entity-options.interface.ts:43](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-options.interface.ts#L43)

受权限约束的写操作

## Remarks

只有这三种：读不在模型里——本地库的读权限没有可执行的意义，数据已经在用户手里了。
