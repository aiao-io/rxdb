# createMediaQueryStore()

```ts
function createMediaQueryStore(matchMedia, query): object;
```

Defined in: [media.ts:22](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/media.ts#L22)

把媒体查询的匹配状态做成响应式存储。

## Parameters

| Parameter    | Type                                                                      | Description                                             |
| ------------ | ------------------------------------------------------------------------- | ------------------------------------------------------- |
| `matchMedia` | [`MatchMedia`](/api/rxio-admin/type-aliases/MatchMedia.md) \| `undefined` | 宿主的 `matchMedia`；缺省（SSR / 测试）时恒为 `false`。 |
| `query`      | `string`                                                                  | 媒体查询。                                              |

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
