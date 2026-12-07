# sanitizePreferences()

```ts
function sanitizePreferences(raw, defaults, constraints?): AdminPreferences;
```

Defined in: [preferences/merge.ts:148](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/merge.ts#L148)

按默认树的形状清洗任意输入：丢弃未知键，类型不符或越界的叶子回到默认值，
数值按约束夹取，部件顺序补全为完整排列。永不抛错。

## Parameters

| Parameter      | Type                                                                             | Description                                    |
| -------------- | -------------------------------------------------------------------------------- | ---------------------------------------------- |
| `raw`          | `unknown`                                                                        | 待清洗的输入（来自存储、导入或补丁合并结果）。 |
| `defaults`     | [`AdminPreferences`](/api/rxio-admin/interfaces/AdminPreferences.md)             | 默认树，决定形状与回退值。                     |
| `constraints?` | [`PreferenceConstraints`](/api/rxio-admin/type-aliases/PreferenceConstraints.md) | 叶子约束。                                     |

## Returns

[`AdminPreferences`](/api/rxio-admin/interfaces/AdminPreferences.md)

完整合法的偏好树。
