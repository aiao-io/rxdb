# AdminLayout()

```ts
function AdminLayout(props): ReactElement;
```

Defined in: [packages/rx-admin-react/src/layout/admin-layout.tsx:63](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-react/src/layout/admin-layout.tsx#L63)

后台外壳布局：侧栏 / 顶栏 / 页签栏 / 内容区 / 页脚 / 状态栏，外加偏好抽屉、命令面板、锁屏与水印。
布局模式、尺寸、显隐全部由外壳偏好驱动；路由库无关，应用只需传入当前地址并在 `navigate` 回调里跳转。

## Parameters

| Parameter | Type                                                                     | Description                        |
| --------- | ------------------------------------------------------------------------ | ---------------------------------- |
| `props`   | [`AdminLayoutProps`](/api/rx-admin-react/interfaces/AdminLayoutProps.md) | 菜单、当前地址、路由出口与扩展槽。 |

## Returns

`ReactElement`

外壳元素。
