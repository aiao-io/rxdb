# normalizeBomError()

```ts
function normalizeBomError(cause): BomError | undefined;
```

Defined in: [rx-plugin-bom/src/types.ts:222](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/types.ts#L222)

把底层适配器错误归一为 BOM 错误类

## Parameters

| Parameter | Type      | Description                      |
| --------- | --------- | -------------------------------- |
| `cause`   | `unknown` | 底层错误（适配器抛出的包装错误） |

## Returns

[`BomError`](/api/rx-plugin-bom/classes/BomError.md) \| `undefined`

归一后的错误类；不是 BOM 触发器消息时返回 `undefined`（原样上抛）
