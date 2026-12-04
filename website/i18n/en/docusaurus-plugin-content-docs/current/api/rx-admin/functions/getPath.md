# getPath()

```ts
function getPath(tree, path): unknown;
```

Defined in: [preferences/merge.ts:162](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/preferences/merge.ts#L162)

读取点分路径的值。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `tree`    | `unknown` | 偏好树。    |
| `path`    | `string`  | 点分路径。  |

## Returns

`unknown`

值；路径不存在返回 `undefined`。
