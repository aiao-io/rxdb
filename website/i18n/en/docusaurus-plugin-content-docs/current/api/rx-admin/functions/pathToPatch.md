# pathToPatch()

```ts
function pathToPatch(path, value): UnknownRecord;
```

Defined in: [rx-admin/src/preferences/merge.ts:172](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/merge.ts#L172)

把点分路径的值转成补丁对象。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `path`    | `string`  | 点分路径。  |
| `value`   | `unknown` | 值。        |

## Returns

`UnknownRecord`

可交给 [applyPatch](/api/rx-admin/functions/applyPatch.md) 的补丁。
