# buildDrawerModel()

```ts
function buildDrawerModel(input): DrawerTab[];
```

Defined in: [packages/rx-admin/src/preferences/drawer-model.ts:163](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/preferences/drawer-model.ts#L163)

由偏好项构建抽屉的页签 / 分组 / 设置行视图模型：文案已翻译、选项已解析、当前值与可操作状态已计算，
三端只需按 `control.kind` 渲染，不再各自判断。

## Parameters

| Parameter | Type                                                               | Description                    |
| --------- | ------------------------------------------------------------------ | ------------------------------ |
| `input`   | [`DrawerModelInput`](/api/rx-admin/interfaces/DrawerModelInput.md) | 偏好、偏好项、翻译与写入函数。 |

## Returns

[`DrawerTab`](/api/rx-admin/interfaces/DrawerTab.md)[]

固定顺序的页签；没有内容的页签 `sections` 为空。
