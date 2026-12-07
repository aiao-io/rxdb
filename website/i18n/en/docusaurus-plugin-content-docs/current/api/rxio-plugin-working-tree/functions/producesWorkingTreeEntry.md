# producesWorkingTreeEntry()

```ts
function producesWorkingTreeEntry(callsite): boolean;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/trusted-callsite-capture.ts:23](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/trusted-callsite-capture.ts#L23)

这条受信路径会产生工作树单元吗

## Parameters

| Parameter  | Type                                                         | Description  |
| ---------- | ------------------------------------------------------------ | ------------ |
| `callsite` | [`TrustedCallsite`](/api/rxio/interfaces/TrustedCallsite.md) | 登记表的一行 |

## Returns

`boolean`

矩阵判成 `capture` 即 `true`

## Remarks

答案从 [classifyWriteEntrance](/api/rxio-plugin-working-tree/functions/classifyWriteEntrance.md) 算出来，不在登记表里另抄一列。整行写入（受信路径全是批量
投影重写）配一个**已启用**的能力位与版本化目标表，是这些路径在运行时的真实形态。
