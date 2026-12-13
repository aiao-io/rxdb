# timezoneOptions()

```ts
function timezoneOptions(current, now): PreferenceOption[];
```

Defined in: [packages/rx-admin/src/widgets/timezone.ts:146](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/timezone.ts#L146)

偏好抽屉里「时区」下拉的选项：第一项跟随浏览器，其后是常用时区；当前值不在常用列表（如导入的配置）时补一项。

## Parameters

| Parameter | Type     | Description  |
| --------- | -------- | ------------ |
| `current` | `string` | 当前偏好值。 |
| `now`     | `Date`   | 时刻。       |

## Returns

[`PreferenceOption`](/api/rx-admin/interfaces/PreferenceOption.md)[]

选项。
