# ENTITY_TABLE_CONFIG

```ts
const ENTITY_TABLE_CONFIG: Context<EntityTableConfig | undefined>;
```

Defined in: [rx-model-react/src/entity-table/config.tsx:24](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-react/src/entity-table/config.tsx#L24)

实体表格配置 context。

## Example

```tsx
<ENTITY_TABLE_CONFIG.Provider value={{ tooltipDelay: 400 }}>
  <EntityTable records={records} columns={columns} />
</ENTITY_TABLE_CONFIG.Provider>
```
