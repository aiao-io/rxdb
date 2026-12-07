# buildFieldMatchExpression()

```ts
function buildFieldMatchExpression(field, compiled): string;
```

Defined in: [rxio-plugin-search/src/core/search-engine.ts:81](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/core/search-engine.ts#L81)

FTS5 列过滤表达式：`<field> : (<compiled.match>)`

## Parameters

| Parameter  | Type            |
| ---------- | --------------- |
| `field`    | `string`        |
| `compiled` | `CompiledQuery` |

## Returns

`string`
