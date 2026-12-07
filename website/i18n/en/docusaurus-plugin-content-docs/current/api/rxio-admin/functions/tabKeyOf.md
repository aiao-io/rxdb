# tabKeyOf()

```ts
function tabKeyOf(url): string;
```

Defined in: [tabs/tabs-ops.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/tabs/tabs-ops.ts#L42)

把地址规整为页签键：去掉查询串、哈希与末尾斜杠（根路径除外）。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `url`     | `string` | 地址。      |

## Returns

`string`

页签键。
