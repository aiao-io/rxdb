# nextLabelColor()

```ts
function nextLabelColor(usedColors): string;
```

Defined in: [packages/rx-plugin-board/src/palette.ts:25](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/palette.ts#L25)

新标签的默认色：第一个未被当前板使用的预设色，全部用过后从头循环。
按小写比对、不展开 `#rgb` 短格式：8 个预设色都没有 3 位写法，短格式自定义色不会与预设相撞；
同一颜色的长短两种写法只会在预设全部用完后多算一个「已用」，挪动循环起点。

## Parameters

| Parameter    | Type                |
| ------------ | ------------------- |
| `usedColors` | readonly `string`[] |

## Returns

`string`
