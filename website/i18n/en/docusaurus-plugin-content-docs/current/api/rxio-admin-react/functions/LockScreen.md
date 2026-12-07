# LockScreen()

```ts
function LockScreen(): ReactElement;
```

Defined in: [lock/lock-screen.tsx:91](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/lock/lock-screen.tsx#L91)

锁屏：模态 `<dialog>` 遮住界面，Esc 不能关闭；未设置密码时先要求设置，忘记密码可重置（数据不受影响）。

## Returns

`ReactElement`

锁屏元素；未锁定时 `<dialog>` 保持关闭。
