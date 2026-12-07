# formatAsTsv()

```ts
function formatAsTsv(clipboard): string;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-clipboard.d.ts:34](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/table-clipboard.d.ts#L34)

将 ClipboardContent 序列化为 TSV 字符串

## Parameters

| Parameter   | Type                                                                           | Description    |
| ----------- | ------------------------------------------------------------------------------ | -------------- |
| `clipboard` | [`ClipboardContent`](/api/rxio-model-angular/type-aliases/ClipboardContent.md) | 内部剪贴板内容 |

## Returns

`string`

TSV 格式文本，null/undefined 值序列化为空字符串
