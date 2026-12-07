# createQueryConverter()

```ts
function createQueryConverter<T>(options?): QueryConverter<T>;
```

Defined in: [rxio-model/dist/query-builder/services/query-converter.service.d.ts:75](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-converter.service.d.ts#L75)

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
