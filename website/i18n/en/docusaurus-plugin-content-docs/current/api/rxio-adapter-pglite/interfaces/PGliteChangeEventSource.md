# PGliteChangeEventSource

Defined in: [rxio-adapter-pglite/src/PGliteClient.ts:350](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/PGliteClient.ts#L350)

变更事件源：能挂/摘 [PGliteChangeType](/api/rxio-adapter-pglite/enumerations/PGliteChangeType.md) 监听的客户端。

## Remarks

与 [IPGliteClient](/api/rxio-adapter-pglite/interfaces/IPGliteClient.md) 分开声明，是因为**能不能推变更**和**能不能执行 SQL** 是两件事：
只读或纯查询用途的客户端可以只满足后者。适配器按这个契约结构化判定，而不是按具体类，
否则代理实现（US-208 的桌面客户端）会被 `instanceof` 判为不支持——症状是变更事件全丢，
而且 `disconnect()` 也不会去解绑它。

## Methods

### addEventListener() \{#addeventlistener\}

```ts
addEventListener<T>(type, listener): void;
```

Defined in: [rxio-adapter-pglite/src/PGliteClient.ts:351](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/PGliteClient.ts#L351)

#### Type Parameters

| Type Parameter                                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ keyof [`PGliteClientEvents`](/api/rxio-adapter-pglite/interfaces/PGliteClientEvents.md) |

#### Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `type`     | `T`                 |
| `listener` | (`event`) => `void` |

#### Returns

`void`

---

### removeEventListener() \{#removeeventlistener\}

```ts
removeEventListener<T>(type, listener): void;
```

Defined in: [rxio-adapter-pglite/src/PGliteClient.ts:352](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/PGliteClient.ts#L352)

#### Type Parameters

| Type Parameter                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-1"></a> `T` _extends_ keyof [`PGliteClientEvents`](/api/rxio-adapter-pglite/interfaces/PGliteClientEvents.md) |

#### Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `type`     | `T`                 |
| `listener` | (`event`) => `void` |

#### Returns

`void`
