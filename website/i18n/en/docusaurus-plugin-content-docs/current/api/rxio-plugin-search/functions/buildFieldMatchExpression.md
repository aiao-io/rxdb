# buildFieldMatchExpression()

```ts
function buildFieldMatchExpression(field, compiled): string;
```

Defined in: [rxio-plugin-search/src/core/search-engine.ts:81](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/search-engine.ts#L81)

FTS5 列过滤表达式：`<field> : (<compiled.match>)`

## Parameters

| Parameter  | Type            |
| ---------- | --------------- |
| `field`    | `string`        |
| `compiled` | `CompiledQuery` |

## Returns

`string`
