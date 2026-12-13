# getPath()

```ts
function getPath(tree, path): unknown;
```

Defined in: [packages/rx-admin/src/preferences/merge.ts:187](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/preferences/merge.ts#L187)

读取点分路径的值。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `tree`    | `unknown` | 偏好树。    |
| `path`    | `string`  | 点分路径。  |

## Returns

`unknown`

值；路径不存在返回 `undefined`。
