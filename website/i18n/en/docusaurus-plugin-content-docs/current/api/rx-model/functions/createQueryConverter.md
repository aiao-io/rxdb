# createQueryConverter()

```ts
function createQueryConverter<T>(options?): QueryConverter<T>;
```

Defined in: [packages/rx-model/src/query-builder/services/query-converter.service.ts:151](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/services/query-converter.service.ts#L151)

创建 QueryConverter 实例的工厂函数

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                         | Description |
| ---------- | ---------------------------------------------------------------------------- | ----------- |
| `options?` | [`QueryConverterOptions`](/api/rx-model/interfaces/QueryConverterOptions.md) | 转换选项    |

## Returns

[`QueryConverter`](/api/rx-model/classes/QueryConverter.md)&lt;`T`&gt;

新的 QueryConverter 实例
