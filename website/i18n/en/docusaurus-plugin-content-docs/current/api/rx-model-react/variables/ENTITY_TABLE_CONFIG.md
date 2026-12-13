# ENTITY_TABLE_CONFIG

```ts
const ENTITY_TABLE_CONFIG: Context<EntityTableConfig | undefined>;
```

Defined in: [packages/rx-model-react/src/entity-table/config.tsx:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/entity-table/config.tsx#L24)

实体表格配置 context。

## Example

```tsx
<ENTITY_TABLE_CONFIG.Provider value={{ tooltipDelay: 400 }}>
  <EntityTable records={records} columns={columns} />
</ENTITY_TABLE_CONFIG.Provider>
```
