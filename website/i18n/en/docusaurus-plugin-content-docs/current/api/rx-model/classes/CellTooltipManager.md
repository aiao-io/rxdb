# CellTooltipManager

Defined in: [packages/rx-model/src/entity-table/vtable/table-tooltip.ts:30](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-tooltip.ts#L30)

单元格错误 tooltip 生命周期管理

## Constructors

### Constructor

```ts
new CellTooltipManager(): CellTooltipManager;
```

#### Returns

`CellTooltipManager`

## Methods

### cleanup() \{#cleanup\}

```ts
cleanup(): void;
```

Defined in: [packages/rx-model/src/entity-table/vtable/table-tooltip.ts:65](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-tooltip.ts#L65)

销毁时清理定时器

#### Returns

`void`

---

### hide() \{#hide\}

```ts
hide(setTooltip): void;
```

Defined in: [packages/rx-model/src/entity-table/vtable/table-tooltip.ts:55](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-tooltip.ts#L55)

隐藏 tooltip

#### Parameters

| Parameter    | Type              |
| ------------ | ----------------- |
| `setTooltip` | (`tip`) => `void` |

#### Returns

`void`

---

### showError() \{#showerror\}

```ts
showError(
   table,
   col,
   row,
   content,
   setTooltip,
   delay?
): void;
```

Defined in: [packages/rx-model/src/entity-table/vtable/table-tooltip.ts:35](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-tooltip.ts#L35)

延迟显示错误 tooltip

#### Parameters

| Parameter    | Type              | Default value           |
| ------------ | ----------------- | ----------------------- |
| `table`      | `ListTableAll`    | `undefined`             |
| `col`        | `number`          | `undefined`             |
| `row`        | `number`          | `undefined`             |
| `content`    | `string`          | `undefined`             |
| `setTooltip` | (`tip`) => `void` | `undefined`             |
| `delay?`     | `number`          | `DEFAULT_TOOLTIP_DELAY` |

#### Returns

`void`
