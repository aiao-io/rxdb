# deriveLayout()

```ts
function deriveLayout(input): LayoutState;
```

Defined in: [rx-admin/src/layout/layout-state.ts:77](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/layout-state.ts#L77)

由偏好、视口与菜单推导布局。

## Parameters

| Parameter | Type                                                     | Description                    |
| --------- | -------------------------------------------------------- | ------------------------------ |
| `input`   | [`LayoutInput`](/api/rx-admin/interfaces/LayoutInput.md) | 偏好、视口、最大化与菜单状态。 |

## Returns

[`LayoutState`](/api/rx-admin/interfaces/LayoutState.md)

布局。

## Remarks

侧栏被关闭（`sidebar.enable = false`）时，导航自动回退到顶栏水平菜单，不会让用户失去导航入口。
