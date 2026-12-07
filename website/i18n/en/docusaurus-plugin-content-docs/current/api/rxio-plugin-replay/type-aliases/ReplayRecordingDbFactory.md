# ReplayRecordingDbFactory

```ts
type ReplayRecordingDbFactory = (entities) => RxDB | Promise<RxDB>;
```

Defined in: [rxio-plugin-replay/src/options.ts:29](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/options.ts#L29)

录制库工厂：收到本插件的实体清单，返回一个**独立**的 `RxDB`（不要是被录的应用库）。

## Parameters

| Parameter  | Type                                                            |
| ---------- | --------------------------------------------------------------- |
| `entities` | readonly [`EntityType`](/api/rxio/type-aliases/EntityType.md)[] |

## Returns

\| [`RxDB`](/api/rxio/classes/RxDB.md)
\| `Promise`&lt;[`RxDB`](/api/rxio/classes/RxDB.md)&gt;

## Remarks

每个连接纪元只在第一次需要存储时调用一次。返回的库若尚未 `init()`，插件替它 `init()` 后再 `connect()`。
