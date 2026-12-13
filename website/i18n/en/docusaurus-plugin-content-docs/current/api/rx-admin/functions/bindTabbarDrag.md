# bindTabbarDrag()

```ts
function bindTabbarDrag(list, tabs, preferences): () => void;
```

Defined in: [packages/rx-admin/src/tabs/tabbar-drag.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/tabs/tabbar-drag.ts#L12)

给页签列表绑定拖放排序。预览只移动 DOM 中的占位和相邻页签，放下时提交到存储；固定页签与普通页签互不越界。

## Parameters

| Parameter     | Type                                                            | Description                                    |
| ------------- | --------------------------------------------------------------- | ---------------------------------------------- |
| `list`        | `HTMLUListElement`                                              | 直接包含 `.admin-tab` 的列表，顺序与存储一致。 |
| `tabs`        | [`TabsStore`](/api/rx-admin/classes/TabsStore.md)               | 页签存储。                                     |
| `preferences` | [`PreferencesStore`](/api/rx-admin/classes/PreferencesStore.md) | 外壳偏好，控制是否允许排序。                   |

## Returns

解绑侦听器并清理预览的函数。

() => `void`
