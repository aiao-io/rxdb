# EntityOperation

```ts
type EntityOperation = 'create' | 'update' | 'delete';
```

Defined in: [rx/src/entity/entity-options.interface.ts:43](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/entity/entity-options.interface.ts#L43)

受权限约束的写操作

## Remarks

只有这三种：读不在模型里——本地库的读权限没有可执行的意义，数据已经在用户手里了。
