# pathToPatch()

```ts
function pathToPatch(path, value): UnknownRecord;
```

Defined in: [preferences/merge.ts:172](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/merge.ts#L172)

把点分路径的值转成补丁对象。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `path`    | `string`  | 点分路径。  |
| `value`   | `unknown` | 值。        |

## Returns

`UnknownRecord`

可交给 [applyPatch](/api/rx-admin/functions/applyPatch.md) 的补丁。
