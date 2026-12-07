# useGet()

```ts
function useGet<T>(EntityType, options): RxDBResource<InstanceType<T> | undefined>;
```

Defined in: [rxio-angular/src/hooks.ts:142](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-angular/src/hooks.ts#L142)

通过 ID 获取单个实体

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                            | Description            |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `EntityType` | `T`                                                                                                                                                             | 实体类                 |
| `options`    | [`UseOptions`](/api/rxio-angular/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"getOptions"`&gt;&gt; | 实体 ID 或查询参数对象 |

## Returns

[`RxDBResource`](/api/rxio-angular/interfaces/RxDBResource.md)&lt;`InstanceType`&lt;`T`&gt; \| `undefined`&gt;

返回包含实体的资源 signal

## Example

```typescript
const user = useGet(User, 'user-1');
```
