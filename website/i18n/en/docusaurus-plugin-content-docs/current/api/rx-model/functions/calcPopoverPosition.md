# calcPopoverPosition()

```ts
function calcPopoverPosition(triggerRect, gap?, minSpaceBelow?): object;
```

Defined in: [packages/rx-model/src/query-builder/utils/popover-position.ts:9](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/utils/popover-position.ts#L9)

计算弹出层相对于触发元素的位置，优先下方展示，空间不足时向上。

## Parameters

| Parameter        | Type      | Default value | Description                                     |
| ---------------- | --------- | ------------- | ----------------------------------------------- |
| `triggerRect`    | `DOMRect` | `undefined`   | 触发按钮的 DOMRect                              |
| `gap?`           | `number`  | `2`           | 触发元素与弹出层之间的间距（单位 px，默认 2）   |
| `minSpaceBelow?` | `number`  | `120`         | 判断下方空间是否充足的阈值（单位 px，默认 120） |

## Returns

`object`

弹出层定位信息：left、minWidth，以及 top（下方展示）或 bottom（上方展示）

### bottom?

```ts
bottom?: number;
```

### left

```ts
left: number;
```

### minWidth

```ts
minWidth: number;
```

### top?

```ts
top?: number;
```
