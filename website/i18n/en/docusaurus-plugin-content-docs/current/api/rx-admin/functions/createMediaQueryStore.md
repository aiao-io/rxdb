# createMediaQueryStore()

```ts
function createMediaQueryStore(matchMedia, query): object;
```

Defined in: [packages/rx-admin/src/media.ts:22](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/media.ts#L22)

把媒体查询的匹配状态做成响应式存储。

## Parameters

| Parameter    | Type                                                                    | Description                                             |
| ------------ | ----------------------------------------------------------------------- | ------------------------------------------------------- |
| `matchMedia` | [`MatchMedia`](/api/rx-admin/type-aliases/MatchMedia.md) \| `undefined` | 宿主的 `matchMedia`；缺省（SSR / 测试）时恒为 `false`。 |
| `query`      | `string`                                                                | 媒体查询。                                              |

## Returns

`object`

只读存储与停止监听函数。

### stop

```ts
stop: () => void;
```

#### Returns

`void`

### store

```ts
store: ReadableStore<boolean>;
```
