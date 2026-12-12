# GetEntityMetadataFn

```ts
type GetEntityMetadataFn = (entity) => DevToolsEntityMetadata | undefined;
```

Defined in: [rx-devtools/src/connector-types.ts:95](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/connector-types.ts#L95)

实体元数据读取函数。

## Parameters

| Parameter | Type                                               |
| --------- | -------------------------------------------------- |
| `entity`  | [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Returns

\| [`DevToolsEntityMetadata`](/api/rx-devtools/interfaces/DevToolsEntityMetadata.md)
\| `undefined`

## Remarks

上游 `getEntityMetadata`（fail-fast，未装饰即抛）与 `tryGetEntityMetadata`
（返回 `undefined`）都满足本签名，由调用方决定要哪种语义。
