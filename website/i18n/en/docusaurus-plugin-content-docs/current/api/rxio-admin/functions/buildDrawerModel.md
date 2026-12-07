# buildDrawerModel()

```ts
function buildDrawerModel(input): DrawerTab[];
```

Defined in: [preferences/drawer-model.ts:163](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/drawer-model.ts#L163)

由偏好项构建抽屉的页签 / 分组 / 设置行视图模型：文案已翻译、选项已解析、当前值与可操作状态已计算，
三端只需按 `control.kind` 渲染，不再各自判断。

## Parameters

| Parameter | Type                                                                 | Description                    |
| --------- | -------------------------------------------------------------------- | ------------------------------ |
| `input`   | [`DrawerModelInput`](/api/rxio-admin/interfaces/DrawerModelInput.md) | 偏好、偏好项、翻译与写入函数。 |

## Returns

[`DrawerTab`](/api/rxio-admin/interfaces/DrawerTab.md)[]

固定顺序的页签；没有内容的页签 `sections` 为空。
