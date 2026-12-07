# ENTITY_TABLE_CONFIG

```ts
const ENTITY_TABLE_CONFIG: Context<EntityTableConfig | undefined>;
```

Defined in: [rxio-model-react/src/entity-table/config.tsx:24](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/entity-table/config.tsx#L24)

实体表格配置 context。

## Example

```tsx
<ENTITY_TABLE_CONFIG.Provider value={{ tooltipDelay: 400 }}>
  <EntityTable records={records} columns={columns} />
</ENTITY_TABLE_CONFIG.Provider>
```
