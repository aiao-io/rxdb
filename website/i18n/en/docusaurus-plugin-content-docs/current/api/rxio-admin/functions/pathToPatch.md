# pathToPatch()

```ts
function pathToPatch(path, value): UnknownRecord;
```

Defined in: [preferences/merge.ts:172](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/merge.ts#L172)

把点分路径的值转成补丁对象。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `path`    | `string`  | 点分路径。  |
| `value`   | `unknown` | 值。        |

## Returns

`UnknownRecord`

可交给 [applyPatch](/api/rxio-admin/functions/applyPatch.md) 的补丁。
