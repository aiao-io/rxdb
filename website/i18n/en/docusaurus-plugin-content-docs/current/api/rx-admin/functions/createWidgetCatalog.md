# createWidgetCatalog()

```ts
function createWidgetCatalog(definitions?): WidgetCatalog;
```

Defined in: [packages/rx-admin/src/widgets/widget-catalog.ts:54](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/widget-catalog.ts#L54)

汇总内置与应用登记的顶栏部件。

## Parameters

| Parameter      | Type                                                                          | Default value | Description            |
| -------------- | ----------------------------------------------------------------------------- | ------------- | ---------------------- |
| `definitions?` | readonly [`WidgetDefinition`](/api/rx-admin/interfaces/WidgetDefinition.md)[] | `[]`          | 应用登记的自定义部件。 |

## Returns

[`WidgetCatalog`](/api/rx-admin/interfaces/WidgetCatalog.md)

默认顺序、不可隐藏集合与登记信息。

## Throws

部件键不合法、与内置部件重名或重复登记时抛错。
