# getDocumentRootStyle()

```ts
function getDocumentRootStyle(): Pick<CSSStyleDeclaration, 'getPropertyValue'> | undefined;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-theme.d.ts:32](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/table-theme.d.ts#L32)

获取文档根元素的计算样式

## Returns

`Pick`&lt;`CSSStyleDeclaration`, `"getPropertyValue"`&gt; \| `undefined`

文档根元素计算样式；非浏览器环境（无 document）时返回 undefined
