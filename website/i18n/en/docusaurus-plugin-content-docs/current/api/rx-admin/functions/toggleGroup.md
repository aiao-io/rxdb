# toggleGroup()

```ts
function toggleGroup(open, id): Set<string>;
```

Defined in: [packages/rx-admin/src/layout/menu.ts:207](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/layout/menu.ts#L207)

切换分组展开状态；各分组互不影响，展开一个不会收起其他分组。

## Parameters

| Parameter | Type                          | Description         |
| --------- | ----------------------------- | ------------------- |
| `open`    | `ReadonlySet`&lt;`string`&gt; | 当前展开的分组 id。 |
| `id`      | `string`                      | 被切换的分组 id。   |

## Returns

`Set`&lt;`string`&gt;

新的展开集合，不修改入参。
