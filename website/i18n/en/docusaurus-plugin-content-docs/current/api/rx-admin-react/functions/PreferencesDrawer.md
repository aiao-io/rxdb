# PreferencesDrawer()

```ts
function PreferencesDrawer(): ReactElement;
```

Defined in: [preferences/preferences-drawer.tsx:71](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/preferences-drawer.tsx#L71)

偏好抽屉：由 schema 驱动的五个页签，页脚提供重置 / 复制 / 导入配置。
以原生模态 `<dialog>` 呈现，焦点陷阱、Esc 与背景惰性由浏览器负责。

## Returns

`ReactElement`

抽屉元素。
