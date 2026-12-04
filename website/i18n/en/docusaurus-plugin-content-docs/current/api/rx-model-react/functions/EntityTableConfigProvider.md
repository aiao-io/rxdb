# EntityTableConfigProvider()

```ts
function EntityTableConfigProvider(props): Element;
```

Defined in: [rx-model-react/src/entity-table/config.tsx:31](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/entity-table/config.tsx#L31)

实体表格配置 Provider 组件（等价于直接使用 ENTITY\_TABLE\_CONFIG.Provider）。

## Parameters

| Parameter         | Type                                                                                                                 | Description                               |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `props`           | \{ `children?`: `ReactNode`; `value`: [`EntityTableConfig`](/api/rx-model-react/interfaces/EntityTableConfig.md); \} | `value` 为表格配置，`children` 为消费子树 |
| `props.children?` | `ReactNode`                                                                                                          | -                                         |
| `props.value`     | [`EntityTableConfig`](/api/rx-model-react/interfaces/EntityTableConfig.md)                                           | -                                         |

## Returns

`Element`
