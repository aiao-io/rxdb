# ExportTable

```ts
type ExportTable = 
  | "item"
  | "revision"
  | "header"
  | "line"
  | "occurrence"
  | "designator"
  | "substitute_group"
  | "operation_split";
```

Defined in: [rx-plugin-bom/src/resolve/export-contract.ts:31](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/resolve/export-contract.ts#L31)

导出层（与导入契约的同名层一一对应，见 import-contract.ts）。
