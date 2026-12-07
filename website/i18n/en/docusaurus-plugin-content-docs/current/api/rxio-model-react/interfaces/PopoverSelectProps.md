# PopoverSelectProps

Defined in: [rxio-model-react/src/query-builder/popover-select/popover-select.tsx:25](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/popover-select/popover-select.tsx#L25)

[PopoverSelect](/api/rxio-model-react/functions/PopoverSelect.md) 的 props。

## Properties

### minWidth? \{#minwidth\}

```ts
minWidth?: string;
```

Defined in: [rxio-model-react/src/query-builder/popover-select/popover-select.tsx:33](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/popover-select/popover-select.tsx#L33)

触发器与弹层最小宽度，缺省 `'8rem'`。

---

### onSelectChange? \{#onselectchange\}

```ts
onSelectChange?: (value) => void;
```

Defined in: [rxio-model-react/src/query-builder/popover-select/popover-select.tsx:35](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/popover-select/popover-select.tsx#L35)

选中回调。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `value`   | `string` |

#### Returns

`void`

---

### options \{#options\}

```ts
options: readonly PopoverSelectOption[];
```

Defined in: [rxio-model-react/src/query-builder/popover-select/popover-select.tsx:27](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/popover-select/popover-select.tsx#L27)

可选项列表。

---

### placeholder? \{#placeholder\}

```ts
placeholder?: string;
```

Defined in: [rxio-model-react/src/query-builder/popover-select/popover-select.tsx:31](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/popover-select/popover-select.tsx#L31)

占位文案（未选中或选中值不在选项中时显示），缺省 `'请选择'`。

---

### selected? \{#selected\}

```ts
selected?: string;
```

Defined in: [rxio-model-react/src/query-builder/popover-select/popover-select.tsx:29](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/popover-select/popover-select.tsx#L29)

当前选中值。
