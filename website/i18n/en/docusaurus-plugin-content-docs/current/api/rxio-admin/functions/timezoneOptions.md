# timezoneOptions()

```ts
function timezoneOptions(current, now): PreferenceOption[];
```

Defined in: [widgets/timezone.ts:146](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/widgets/timezone.ts#L146)

偏好抽屉里「时区」下拉的选项：第一项跟随浏览器，其后是常用时区；当前值不在常用列表（如导入的配置）时补一项。

## Parameters

| Parameter | Type     | Description  |
| --------- | -------- | ------------ |
| `current` | `string` | 当前偏好值。 |
| `now`     | `Date`   | 时刻。       |

## Returns

[`PreferenceOption`](/api/rxio-admin/interfaces/PreferenceOption.md)[]

选项。
