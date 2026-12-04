# applyPatch()

```ts
function applyPatch<T>(current, patch): T;
```

Defined in: [preferences/merge.ts:42](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/merge.ts#L42)

深合并补丁：对象递归，数组与叶子整体替换，`undefined` 忽略，`null` 是有效值。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `current` | `T`       | 当前值。    |
| `patch`   | `unknown` | 补丁。      |

## Returns

`T`

新值，不修改入参。
