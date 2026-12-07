# GetEntityMetadataFn

```ts
type GetEntityMetadataFn = (entity) => DevToolsEntityMetadata | undefined;
```

Defined in: [connector-types.ts:95](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/connector-types.ts#L95)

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
