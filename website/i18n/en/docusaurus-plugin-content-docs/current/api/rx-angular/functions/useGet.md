# useGet()

```ts
function useGet<T>(EntityType, options): AiaoRxResource<InstanceType<T> | undefined>;
```

Defined in: [packages/rx-angular/src/hooks.ts:142](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-angular/src/hooks.ts#L142)

通过 ID 获取单个实体

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                        | Description            |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `EntityType` | `T`                                                                                                                                                         | 实体类                 |
| `options`    | [`UseOptions`](/api/rx-angular/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rx/type-aliases/EntityStaticType.md)&lt;`T`, `"getOptions"`&gt;&gt; | 实体 ID 或查询参数对象 |

## Returns

[`AiaoRxResource`](/api/rx-angular/interfaces/AiaoRxResource.md)&lt;`InstanceType`&lt;`T`&gt; \| `undefined`&gt;

返回包含实体的资源 signal

## Example

```typescript
const user = useGet(User, 'user-1');
```
