# EntityTableConfigProvider()

```ts
function EntityTableConfigProvider(props): Element;
```

Defined in: [packages/rx-model-react/src/entity-table/config.tsx:31](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/entity-table/config.tsx#L31)

实体表格配置 Provider 组件（等价于直接使用 ENTITY\_TABLE\_CONFIG.Provider）。

## Parameters

| Parameter         | Type                                                                                                                 | Description                               |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `props`           | \{ `children?`: `ReactNode`; `value`: [`EntityTableConfig`](/api/rx-model-react/interfaces/EntityTableConfig.md); \} | `value` 为表格配置，`children` 为消费子树 |
| `props.children?` | `ReactNode`                                                                                                          | -                                         |
| `props.value`     | [`EntityTableConfig`](/api/rx-model-react/interfaces/EntityTableConfig.md)                                           | -                                         |

## Returns

`Element`
