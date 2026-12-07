# getPath()

```ts
function getPath(tree, path): unknown;
```

Defined in: [preferences/merge.ts:162](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/merge.ts#L162)

读取点分路径的值。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `tree`    | `unknown` | 偏好树。    |
| `path`    | `string`  | 点分路径。  |

## Returns

`unknown`

值；路径不存在返回 `undefined`。
