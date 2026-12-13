# DECIMAL_FIELDS

```ts
const DECIMAL_FIELDS: readonly string[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:62](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L62)

十进制字段清单（US-511 十进制值合同）：出现在记录里就必须是字符串，收到 JSON number 即拒绝
（AC#14——精度已在调用方的解析里丢失，不能装作没丢）；`null` 放行（可空字段）。
由十进制列登记（decimal-columns）按导入记录层的实体派生（`ratio` 属 US-520 工序分摊子表），登记序即清单序。
