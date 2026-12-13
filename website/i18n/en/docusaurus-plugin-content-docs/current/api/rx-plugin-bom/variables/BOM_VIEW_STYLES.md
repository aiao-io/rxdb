# BOM_VIEW_STYLES

```ts
const BOM_VIEW_STYLES: '\n.bom-view { color: #172337; font: 15px/1.5 system-ui, sans-serif; }\n.bom-tree, .bom-line-editor { background: #fff; border: 1px solid #c7d2df; border-radius: 8px; padding: 16px; }\n.bom-tree [role=tree] { list-style: none; margin: 0; padding: 0; }\n.bom-tree [role=treeitem] { min-height: 40px; border-bottom: 1px solid #e4eaf0; padding: 4px 0; }\n.bom-view button, .bom-view input { font: inherit; border: 1px solid #718096; border-radius: 4px; padding: 6px 10px; }\n.bom-view button { color: #172337; background: #f2f6fa; cursor: pointer; }\n.bom-view :focus-visible { outline: 3px solid #1459b8; outline-offset: 2px; }\n.bom-view :disabled { opacity: .65; cursor: default; }\n.bom-view [role=alert] { color: #9b1c1c; }\n.bom-line-editor label { display: grid; gap: 4px; margin-bottom: 12px; }\n.bom-line-editor input { color: #172337; background: #fff; min-width: 0; }\n.bom-node-content { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }\n.bom-node-quantity { font-variant-numeric: tabular-nums; }\n.bom-view [role=status] { color: #40516a; }\n';
```

Defined in: [packages/rx-plugin-bom/src/view-fields.ts:52](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-fields.ts#L52)

三框架使用相同视觉规则；原生控件、状态与焦点拥有清晰对比度。
