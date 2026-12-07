# placePopover()

```ts
function placePopover(anchor, size, viewport, options?): object;
```

Defined in: [rxio-plugin-board/src/popover.ts:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/popover.ts#L31)

弹层左上角坐标：默认放在触发器下方；下方放不下且上方更宽裕时翻到上方；
横向与纵向最后都夹回视口内。

## Parameters

| Parameter         | Type                                                                    |
| ----------------- | ----------------------------------------------------------------------- |
| `anchor`          | [`PopoverAnchor`](/api/rxio-plugin-board/interfaces/PopoverAnchor.md)   |
| `size`            | \{ `height`: `number`; `width`: `number`; \}                            |
| `size.height`     | `number`                                                                |
| `size.width`      | `number`                                                                |
| `viewport`        | \{ `height`: `number`; `width`: `number`; \}                            |
| `viewport.height` | `number`                                                                |
| `viewport.width`  | `number`                                                                |
| `options?`        | [`PopoverOptions`](/api/rxio-plugin-board/interfaces/PopoverOptions.md) |

## Returns

`object`

### left

```ts
readonly left: number;
```

### top

```ts
readonly top: number;
```
