# handleBomTreeKey()

```ts
function handleBomTreeKey(key, nodes, index, actions): boolean;
```

Defined in: [rx-plugin-bom/src/view-navigation.ts:4](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/view-navigation.ts#L4)

执行三框架共用的树键盘语义，返回是否消费该按键。

## Parameters

| Parameter        | Type                                                                              |
| ---------------- | --------------------------------------------------------------------------------- |
| `key`            | `string`                                                                          |
| `nodes`          | readonly [`BomViewNode`](/api/rx-plugin-bom/interfaces/BomViewNode.md)[]          |
| `index`          | `number`                                                                          |
| `actions`        | \{ `edit`(`node`): `void`; `focus`(`index`): `void`; `toggle`(`path`): `void`; \} |
| `actions.edit`   | (`node`) => `void`                                                                |
| `actions.focus`  | (`index`) => `void`                                                               |
| `actions.toggle` | (`path`) => `void`                                                                |

## Returns

`boolean`
