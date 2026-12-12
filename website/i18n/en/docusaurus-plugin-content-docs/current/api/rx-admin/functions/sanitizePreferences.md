# sanitizePreferences()

```ts
function sanitizePreferences(raw, defaults, constraints?): AdminPreferences;
```

Defined in: [rx-admin/src/preferences/merge.ts:148](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/merge.ts#L148)

按默认树的形状清洗任意输入：丢弃未知键，类型不符或越界的叶子回到默认值，
数值按约束夹取，部件顺序补全为完整排列。永不抛错。

## Parameters

| Parameter      | Type                                                                           | Description                                    |
| -------------- | ------------------------------------------------------------------------------ | ---------------------------------------------- |
| `raw`          | `unknown`                                                                      | 待清洗的输入（来自存储、导入或补丁合并结果）。 |
| `defaults`     | [`AdminPreferences`](/api/rx-admin/interfaces/AdminPreferences.md)             | 默认树，决定形状与回退值。                     |
| `constraints?` | [`PreferenceConstraints`](/api/rx-admin/type-aliases/PreferenceConstraints.md) | 叶子约束。                                     |

## Returns

[`AdminPreferences`](/api/rx-admin/interfaces/AdminPreferences.md)

完整合法的偏好树。
