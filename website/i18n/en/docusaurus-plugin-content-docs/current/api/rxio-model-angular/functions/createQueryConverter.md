# createQueryConverter()

```ts
function createQueryConverter<T>(options?): QueryConverter<T>;
```

Defined in: [rxio-model/dist/query-builder/services/query-converter.service.d.ts:75](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-converter.service.d.ts#L75)

创建 QueryConverter 实例的工厂函数

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                                   | Description |
| ---------- | -------------------------------------------------------------------------------------- | ----------- |
| `options?` | [`QueryConverterOptions`](/api/rxio-model-angular/interfaces/QueryConverterOptions.md) | 转换选项    |

## Returns

[`QueryConverter`](/api/rxio-model-angular/classes/QueryConverter.md)&lt;`T`&gt;

新的 QueryConverter 实例
