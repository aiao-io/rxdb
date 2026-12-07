# computeTooltipPosition()

```ts
function computeTooltipPosition(
  container,
  rect
): {
  x: number;
  y: number;
} | null;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-tooltip.d.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/table-tooltip.d.ts#L9)

计算 tooltip 在页面上的绝对位置

## Parameters

| Parameter   | Type                                                        | Description                                    |
| ----------- | ----------------------------------------------------------- | ---------------------------------------------- |
| `container` | `HTMLElement` \| `null` \| `undefined`                      | tooltip 所在容器元素                           |
| `rect`      | `Record`&lt;`string`, `number`&gt; \| `null` \| `undefined` | 单元格矩形信息（x/left、y/top、height/bottom） |

## Returns

\| \{
`x`: `number`;
`y`: `number`;
\}
\| `null`

页面坐标（位于单元格下方）；容器、矩形或位置信息缺失时返回 null
