# TableClipboardManager

Defined in: [rxio-model/dist/entity-table/vtable/table-clipboard.d.ts:81](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/table-clipboard.d.ts#L81)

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

Defined in: [rxio-model/dist/entity-table/vtable/table-clipboard.d.ts:84](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/table-clipboard.d.ts#L84)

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

Defined in: [rxio-model/dist/entity-table/vtable/table-clipboard.d.ts:86](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/table-clipboard.d.ts#L86)

粘贴：系统剪贴板文本与上次写入不同时按文本解析，否则退回内部备份按列匹配写入

#### Parameters

| Parameter  | Type                                           |
| ---------- | ---------------------------------------------- |
| `table`    | `ListTableAll`                                 |
| `columns?` | readonly `Record`&lt;`string`, `unknown`&gt;[] |

#### Returns

`Promise`&lt;[`PendingWrite`](/api/rxio-model-angular/interfaces/PendingWrite.md)[]&gt;
