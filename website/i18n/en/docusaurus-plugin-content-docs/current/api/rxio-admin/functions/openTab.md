# openTab()

```ts
function openTab(state, tab, options): TabsState;
```

Defined in: [tabs/tabs-ops.ts:81](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L81)

打开（或激活）页签：已存在则更新标题并激活，不存在则追加到非固定区末尾；超出上限时淘汰最早的非固定、非当前页签。

## Parameters

| Parameter              | Type                                                   | Description                             |
| ---------------------- | ------------------------------------------------------ | --------------------------------------- |
| `state`                | [`TabsState`](/api/rxio-admin/interfaces/TabsState.md)   | 当前状态。                              |
| `tab`                  | [`TabItem`](/api/rxio-admin/interfaces/TabItem.md)       | 页签（`pinned` 对已存在的页签不生效）。 |
| `options`              | \{ `maxCount`: `number`; `visitHistory`: `boolean`; \} | 页签上限（0 不限）与是否记录访问历史。  |
| `options.maxCount`     | `number`                                               | -                                       |
| `options.visitHistory` | `boolean`                                              | -                                       |

## Returns

[`TabsState`](/api/rxio-admin/interfaces/TabsState.md)

新状态。
