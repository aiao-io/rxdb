# getDocumentRootStyle()

```ts
function getDocumentRootStyle(): Pick<CSSStyleDeclaration, 'getPropertyValue'> | undefined;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-theme.d.ts:32](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/vtable/table-theme.d.ts#L32)

获取文档根元素的计算样式

## Returns

`Pick`&lt;`CSSStyleDeclaration`, `"getPropertyValue"`&gt; \| `undefined`

文档根元素计算样式；非浏览器环境（无 document）时返回 undefined
