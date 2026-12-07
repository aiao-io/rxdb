# deriveLayout()

```ts
function deriveLayout(input): LayoutState;
```

Defined in: [layout/layout-state.ts:77](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/layout/layout-state.ts#L77)

由偏好、视口与菜单推导布局。

## Parameters

| Parameter | Type                                                       | Description                    |
| --------- | ---------------------------------------------------------- | ------------------------------ |
| `input`   | [`LayoutInput`](/api/rxio-admin/interfaces/LayoutInput.md) | 偏好、视口、最大化与菜单状态。 |

## Returns

[`LayoutState`](/api/rxio-admin/interfaces/LayoutState.md)

布局。

## Remarks

侧栏被关闭（`sidebar.enable = false`）时，导航自动回退到顶栏水平菜单，不会让用户失去导航入口。
