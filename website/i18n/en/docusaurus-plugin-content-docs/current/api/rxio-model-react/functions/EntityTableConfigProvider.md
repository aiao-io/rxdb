# EntityTableConfigProvider()

```ts
function EntityTableConfigProvider(props): Element;
```

Defined in: [rxio-model-react/src/entity-table/config.tsx:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/config.tsx#L31)

实体表格配置 Provider 组件（等价于直接使用 ENTITY\_TABLE\_CONFIG.Provider）。

## Parameters

| Parameter         | Type                                                                                                                   | Description                               |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `props`           | \{ `children?`: `ReactNode`; `value`: [`EntityTableConfig`](/api/rxio-model-react/interfaces/EntityTableConfig.md); \} | `value` 为表格配置，`children` 为消费子树 |
| `props.children?` | `ReactNode`                                                                                                            | -                                         |
| `props.value`     | [`EntityTableConfig`](/api/rxio-model-react/interfaces/EntityTableConfig.md)                                           | -                                         |

## Returns

`Element`
