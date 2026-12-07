# AdminLayout()

```ts
function AdminLayout(props): ReactElement;
```

Defined in: [layout/admin-layout.tsx:46](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/layout/admin-layout.tsx#L46)

后台外壳布局：侧栏 / 顶栏 / 页签栏 / 内容区 / 页脚，外加偏好抽屉、命令面板、锁屏与水印。
布局模式、尺寸、显隐全部由外壳偏好驱动；路由库无关，应用只需传入当前地址并在 `navigate` 回调里跳转。

## Parameters

| Parameter | Type                                                                       | Description                        |
| --------- | -------------------------------------------------------------------------- | ---------------------------------- |
| `props`   | [`AdminLayoutProps`](/api/rxio-admin-react/interfaces/AdminLayoutProps.md) | 菜单、当前地址、路由出口与扩展槽。 |

## Returns

`ReactElement`

外壳元素。
