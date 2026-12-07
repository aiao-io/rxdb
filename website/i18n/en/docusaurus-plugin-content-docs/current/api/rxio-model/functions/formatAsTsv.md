# formatAsTsv()

```ts
function formatAsTsv(clipboard): string;
```

Defined in: [rxio-model/src/entity-table/vtable/table-clipboard.ts:227](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/vtable/table-clipboard.ts#L227)

将 ClipboardContent 序列化为 TSV 字符串

## Parameters

| Parameter   | Type                                                                   | Description    |
| ----------- | ---------------------------------------------------------------------- | -------------- |
| `clipboard` | [`ClipboardContent`](/api/rxio-model/type-aliases/ClipboardContent.md) | 内部剪贴板内容 |

## Returns

`string`

TSV 格式文本，null/undefined 值序列化为空字符串
