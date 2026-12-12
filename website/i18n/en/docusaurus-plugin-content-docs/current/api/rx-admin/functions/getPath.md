# getPath()

```ts
function getPath(tree, path): unknown;
```

Defined in: [rx-admin/src/preferences/merge.ts:162](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/merge.ts#L162)

读取点分路径的值。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `tree`    | `unknown` | 偏好树。    |
| `path`    | `string`  | 点分路径。  |

## Returns

`unknown`

值；路径不存在返回 `undefined`。
