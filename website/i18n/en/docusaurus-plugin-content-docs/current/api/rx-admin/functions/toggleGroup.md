# toggleGroup()

```ts
function toggleGroup(open, id, siblings, accordion): Set<string>;
```

Defined in: [rx-admin/src/layout/menu.ts:191](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/menu.ts#L191)

切换分组展开状态；手风琴模式下同级只保留一个展开。

## Parameters

| Parameter   | Type                          | Description                           |
| ----------- | ----------------------------- | ------------------------------------- |
| `open`      | `ReadonlySet`&lt;`string`&gt; | 当前展开的分组 id。                   |
| `id`        | `string`                      | 被切换的分组 id。                     |
| `siblings`  | readonly `string`[]           | 与被切换分组同级的分组 id（含自身）。 |
| `accordion` | `boolean`                     | 是否手风琴。                          |

## Returns

`Set`&lt;`string`&gt;

新的展开集合。
