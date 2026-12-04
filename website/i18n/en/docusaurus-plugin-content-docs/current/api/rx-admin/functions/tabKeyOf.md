# tabKeyOf()

```ts
function tabKeyOf(url): string;
```

Defined in: [tabs/tabs-ops.ts:42](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L42)

把地址规整为页签键：去掉查询串、哈希与末尾斜杠（根路径除外）。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `url`     | `string` | 地址。      |

## Returns

`string`

页签键。
