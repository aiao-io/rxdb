# normalizeBomError()

```ts
function normalizeBomError(cause): BomError | undefined;
```

Defined in: [packages/rx-plugin-bom/src/types.ts:222](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/types.ts#L222)

把底层适配器错误归一为 BOM 错误类

## Parameters

| Parameter | Type      | Description                      |
| --------- | --------- | -------------------------------- |
| `cause`   | `unknown` | 底层错误（适配器抛出的包装错误） |

## Returns

[`BomError`](/api/rx-plugin-bom/classes/BomError.md) \| `undefined`

归一后的错误类；不是 BOM 触发器消息时返回 `undefined`（原样上抛）
