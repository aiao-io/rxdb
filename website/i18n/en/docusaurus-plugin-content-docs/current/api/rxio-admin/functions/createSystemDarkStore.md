# createSystemDarkStore()

```ts
function createSystemDarkStore(matchMedia): object;
```

Defined in: [theme/system-theme.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/theme/system-theme.ts#L11)

观察系统是否处于深色模式。

## Parameters

| Parameter    | Type                                                                      | Description                                         |
| ------------ | ------------------------------------------------------------------------- | --------------------------------------------------- |
| `matchMedia` | [`MatchMedia`](/api/rxio-admin/type-aliases/MatchMedia.md) \| `undefined` | 宿主的 `matchMedia`；缺省（SSR / 测试）时恒为浅色。 |

## Returns

`object`

只读存储与停止函数。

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
