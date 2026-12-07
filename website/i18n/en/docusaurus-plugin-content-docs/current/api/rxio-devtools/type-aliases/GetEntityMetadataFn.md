# GetEntityMetadataFn

```ts
type GetEntityMetadataFn = (entity) => DevToolsEntityMetadata | undefined;
```

Defined in: [connector-types.ts:95](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/connector-types.ts#L95)

实体元数据读取函数。

## Parameters

| Parameter | Type                                                 |
| --------- | ---------------------------------------------------- |
| `entity`  | [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Returns

\| [`DevToolsEntityMetadata`](/api/rxio-devtools/interfaces/DevToolsEntityMetadata.md)
\| `undefined`

## Remarks

上游 `getEntityMetadata`（fail-fast，未装饰即抛）与 `tryGetEntityMetadata`
（返回 `undefined`）都满足本签名，由调用方决定要哪种语义。
