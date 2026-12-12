# LockScreen()

```ts
function LockScreen(): ReactElement;
```

Defined in: [rx-admin-react/src/lock/lock-screen.tsx:91](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin-react/src/lock/lock-screen.tsx#L91)

锁屏：模态 `<dialog>` 遮住界面，Esc 不能关闭；未设置密码时先要求设置，忘记密码可重置（数据不受影响）。

## Returns

`ReactElement`

锁屏元素；未锁定时 `<dialog>` 保持关闭。
