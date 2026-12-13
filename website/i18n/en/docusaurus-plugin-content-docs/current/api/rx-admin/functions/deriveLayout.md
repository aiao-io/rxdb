# deriveLayout()

```ts
function deriveLayout(input): LayoutState;
```

Defined in: [packages/rx-admin/src/layout/layout-state.ts:83](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/layout/layout-state.ts#L83)

由偏好、视口与菜单推导布局。

## Parameters

| Parameter | Type                                                     | Description                                |
| --------- | -------------------------------------------------------- | ------------------------------------------ |
| `input`   | [`LayoutInput`](/api/rx-admin/interfaces/LayoutInput.md) | 偏好、视口、最大化、菜单与状态栏内容状态。 |

## Returns

[`LayoutState`](/api/rx-admin/interfaces/LayoutState.md)

布局。

## Remarks

侧栏被关闭（`sidebar.enable = false`）时，导航自动回退到顶栏水平菜单，不会让用户失去导航入口。
状态栏装的是必须常驻的位置与状态信息，用户不能关掉它：只要应用提供了内容（`hasStatusBar`）就显示，
与页脚、内容最大化、布局模式和窄屏都无关。
