# createQueryConverter()

```ts
function createQueryConverter<T>(options?): QueryConverter<T>;
```

Defined in: [rxio-model/src/query-builder/services/query-converter.service.ts:151](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/query-converter.service.ts#L151)

创建 QueryConverter 实例的工厂函数

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                           | Description |
| ---------- | ------------------------------------------------------------------------------ | ----------- |
| `options?` | [`QueryConverterOptions`](/api/rxio-model/interfaces/QueryConverterOptions.md) | 转换选项    |

## Returns

[`QueryConverter`](/api/rxio-model/classes/QueryConverter.md)&lt;`T`&gt;

新的 QueryConverter 实例
