# pathToPatch()

```ts
function pathToPatch(path, value): UnknownRecord;
```

Defined in: [rx-admin/src/preferences/merge.ts:172](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/preferences/merge.ts#L172)

把点分路径的值转成补丁对象。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `path`    | `string`  | 点分路径。  |
| `value`   | `unknown` | 值。        |

## Returns

`UnknownRecord`

可交给 [applyPatch](/api/rx-admin/functions/applyPatch.md) 的补丁。
