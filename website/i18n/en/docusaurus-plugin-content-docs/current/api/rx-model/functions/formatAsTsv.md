# formatAsTsv()

```ts
function formatAsTsv(clipboard): string;
```

Defined in: [packages/rx-model/src/entity-table/vtable/table-clipboard.ts:227](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-clipboard.ts#L227)

将 ClipboardContent 序列化为 TSV 字符串

## Parameters

| Parameter   | Type                                                                 | Description    |
| ----------- | -------------------------------------------------------------------- | -------------- |
| `clipboard` | [`ClipboardContent`](/api/rx-model/type-aliases/ClipboardContent.md) | 内部剪贴板内容 |

## Returns

`string`

TSV 格式文本，null/undefined 值序列化为空字符串
