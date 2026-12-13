# buildFieldMatchExpression()

```ts
function buildFieldMatchExpression(field, compiled): string;
```

Defined in: [packages/rx-plugin-search/src/core/search-engine.ts:81](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/search-engine.ts#L81)

FTS5 列过滤表达式：`<field> : (<compiled.match>)`

## Parameters

| Parameter  | Type            |
| ---------- | --------------- |
| `field`    | `string`        |
| `compiled` | `CompiledQuery` |

## Returns

`string`
