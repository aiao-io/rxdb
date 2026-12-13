# getDocumentRootStyle()

```ts
function getDocumentRootStyle(): Pick<CSSStyleDeclaration, 'getPropertyValue'> | undefined;
```

Defined in: [rx-model/src/entity-table/vtable/table-theme.ts:50](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model/src/entity-table/vtable/table-theme.ts#L50)

获取文档根元素的计算样式

## Returns

`Pick`&lt;`CSSStyleDeclaration`, `"getPropertyValue"`&gt; \| `undefined`

文档根元素计算样式；非浏览器环境（无 document）时返回 undefined
