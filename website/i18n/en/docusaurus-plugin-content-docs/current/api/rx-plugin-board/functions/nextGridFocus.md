# nextGridFocus()

```ts
function nextGridFocus(columns, currentId, direction): `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [packages/rx-plugin-board/src/keyboard.ts:47](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/keyboard.ts#L47)

焦点移动目标：上下在同列移动、到边界停住；左右跳到最近的非空列同一行（短列取末张）。

## Parameters

| Parameter   | Type                                                                               |
| ----------- | ---------------------------------------------------------------------------------- |
| `columns`   | readonly [`BoardGridColumn`](/api/rx-plugin-board/interfaces/BoardGridColumn.md)[] |
| `currentId` | `` `${string}-${string}-${string}-${string}-${string}` ``                          |
| `direction` | [`BoardGridDirection`](/api/rx-plugin-board/type-aliases/BoardGridDirection.md)    |

## Returns

`` `${string}-${string}-${string}-${string}-${string}` `` \| `null`

目标卡片 id；没有目标（边界或未知卡片）返回 `null`
