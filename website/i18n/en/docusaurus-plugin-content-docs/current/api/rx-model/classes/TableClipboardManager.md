# TableClipboardManager

Defined in: [packages/rx-model/src/entity-table/vtable/table-clipboard.ts:396](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-clipboard.ts#L396)

内部剪贴板管理器 — 封装系统剪贴板 API 交互 + 内部备份

## Constructors

### Constructor

```ts
new TableClipboardManager(): TableClipboardManager;
```

#### Returns

`TableClipboardManager`

## Methods

### copy() \{#copy\}

```ts
copy(table, columns?): Promise<void>;
```

Defined in: [packages/rx-model/src/entity-table/vtable/table-clipboard.ts:401](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-clipboard.ts#L401)

复制当前选区到系统剪贴板，并写入内部备份

#### Parameters

| Parameter  | Type                                           |
| ---------- | ---------------------------------------------- |
| `table`    | `ListTableAll`                                 |
| `columns?` | readonly `Record`&lt;`string`, `unknown`&gt;[] |

#### Returns

`Promise`&lt;`void`&gt;

---

### paste() \{#paste\}

```ts
paste(table, columns?): Promise<PendingWrite[]>;
```

Defined in: [packages/rx-model/src/entity-table/vtable/table-clipboard.ts:415](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-clipboard.ts#L415)

粘贴：系统剪贴板文本与上次写入不同时按文本解析，否则退回内部备份按列匹配写入

#### Parameters

| Parameter  | Type                                           |
| ---------- | ---------------------------------------------- |
| `table`    | `ListTableAll`                                 |
| `columns?` | readonly `Record`&lt;`string`, `unknown`&gt;[] |

#### Returns

`Promise`&lt;[`PendingWrite`](/api/rx-model/interfaces/PendingWrite.md)[]&gt;
