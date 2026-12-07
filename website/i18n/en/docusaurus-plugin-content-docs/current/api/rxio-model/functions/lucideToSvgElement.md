# lucideToSvgElement()

```ts
function lucideToSvgElement(icon, color, size?): SVGSVGElement;
```

Defined in: [rxio-model/src/entity-table/editors/lucide-svg.ts:55](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/editors/lucide-svg.ts#L55)

将 `LucideIconData` 转为内联 SVG 元素（DOM API 构造，免疫标记注入）

## Parameters

| Parameter | Type                                                   | Default value | Description                              |
| --------- | ------------------------------------------------------ | ------------- | ---------------------------------------- |
| `icon`    | [`IconData`](/api/rxio-model/type-aliases/IconData.md) | `undefined`   | lucide 图标数据                          |
| `color`   | `string`                                               | `undefined`   | stroke 颜色（不合法时回退 currentColor） |
| `size?`   | `number`                                               | `13`          | 宽高像素，默认 13                        |

## Returns

`SVGSVGElement`

内联 SVG 元素
