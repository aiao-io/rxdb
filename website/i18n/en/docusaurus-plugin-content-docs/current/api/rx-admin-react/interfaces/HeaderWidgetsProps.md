# HeaderWidgetsProps

Defined in: [packages/rx-admin-react/src/widgets/header-widgets.tsx:190](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-react/src/widgets/header-widgets.tsx#L190)

[HeaderWidgets](/api/rx-admin-react/functions/HeaderWidgets.md) 的属性。

## Properties

### hidden? \{#hidden\}

```ts
readonly hidden?: readonly WidgetKey[];
```

Defined in: [packages/rx-admin-react/src/widgets/header-widgets.tsx:192](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-react/src/widgets/header-widgets.tsx#L192)

已移到其他区域的部件。

---

### renderWidget? \{#renderwidget\}

```ts
readonly renderWidget?: (key) => ReactNode;
```

Defined in: [packages/rx-admin-react/src/widgets/header-widgets.tsx:194](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-react/src/widgets/header-widgets.tsx#L194)

渲染应用登记的自定义部件（`AdminShellOptions.widgets`）；没有渲染入口或返回空时该部件不显示内容。

#### Parameters

| Parameter | Type                                                   |
| --------- | ------------------------------------------------------ |
| `key`     | [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md) |

#### Returns

`ReactNode`
