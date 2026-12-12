# useCount()

```ts
function useCount<T>(EntityType, options): RxDBResource<number>;
```

Defined in: [rx-vue/src/hooks.ts:369](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-vue/src/hooks.ts#L369)

统计匹配条件的实体数

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                      | Description |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `EntityType` | `T`                                                                                                                                                       | 实体类      |
| `options`    | [`UseOptions`](/api/rx-vue/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rx/type-aliases/EntityStaticType.md)&lt;`T`, `"countOptions"`&gt;&gt; | 查询选项    |

## Returns

[`RxDBResource`](/api/rx-vue/interfaces/RxDBResource.md)&lt;`number`&gt;

包含统计数的响应式资源对象
