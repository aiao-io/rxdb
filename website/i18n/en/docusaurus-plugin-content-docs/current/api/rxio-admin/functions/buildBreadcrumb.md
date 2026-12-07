# buildBreadcrumb()

```ts
function buildBreadcrumb<T>(nodes, url, home?): BreadcrumbItem<T>[];
```

Defined in: [layout/menu.ts:122](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/layout/menu.ts#L122)

构建面包屑。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                        | Description                                              |
| --------- | --------------------------------------------------------------------------- | -------------------------------------------------------- |
| `nodes`   | readonly [`MenuNode`](/api/rxio-admin/interfaces/MenuNode.md)&lt;`T`&gt;[]  | 菜单树。                                                 |
| `url`     | `string`                                                                    | 当前地址。                                               |
| `home?`   | [`BreadcrumbItem`](/api/rxio-admin/interfaces/BreadcrumbItem.md)&lt;`T`&gt; | 首页项；传入时作为第一项（对应 `breadcrumb.showHome`）。 |

## Returns

[`BreadcrumbItem`](/api/rxio-admin/interfaces/BreadcrumbItem.md)&lt;`T`&gt;[]

面包屑项；没有匹配返回空数组。
