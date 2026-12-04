# toggleGroup()

```ts
function toggleGroup(open, id, siblings, accordion): Set<string>;
```

Defined in: [layout/menu.ts:191](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/layout/menu.ts#L191)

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
