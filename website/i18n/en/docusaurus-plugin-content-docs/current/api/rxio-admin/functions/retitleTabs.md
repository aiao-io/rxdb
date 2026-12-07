# retitleTabs()

```ts
function retitleTabs(state, resolve): TabsState;
```

Defined in: [tabs/tabs-ops.ts:219](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/tabs/tabs-ops.ts#L219)

按解析函数更新页签标题（语言切换后重新取菜单标题）。

## Parameters

| Parameter | Type                                                   | Description                                   |
| --------- | ------------------------------------------------------ | --------------------------------------------- |
| `state`   | [`TabsState`](/api/rxio-admin/interfaces/TabsState.md) | 当前状态。                                    |
| `resolve` | (`url`) => `string` \| `undefined`                     | 由地址返回标题；返回 `undefined` 保持原标题。 |

## Returns

[`TabsState`](/api/rxio-admin/interfaces/TabsState.md)

新状态；没有变化时返回原对象。
