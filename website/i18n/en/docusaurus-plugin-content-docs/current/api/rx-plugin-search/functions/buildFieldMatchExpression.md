# buildFieldMatchExpression()

```ts
function buildFieldMatchExpression(field, compiled): string;
```

Defined in: [rx-plugin-search/src/core/search-engine.ts:81](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-search/src/core/search-engine.ts#L81)

FTS5 列过滤表达式：`<field> : (<compiled.match>)`

## Parameters

| Parameter  | Type            |
| ---------- | --------------- |
| `field`    | `string`        |
| `compiled` | `CompiledQuery` |

## Returns

`string`
