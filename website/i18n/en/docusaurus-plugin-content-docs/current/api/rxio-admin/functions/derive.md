# derive()

```ts
function derive<S, R>(sources, project): ReadableStore<R>;
```

Defined in: [store.ts:92](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/store.ts#L92)

由多个存储派生只读存储。

## Type Parameters

| Type Parameter                                                                                                                         |
| -------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-s"></a> `S` _extends_ readonly [`ReadableStore`](/api/rxio-admin/interfaces/ReadableStore.md)&lt;`unknown`&gt;[] |
| <a id="type-parameter-r"></a> `R`                                                                                                      |

## Parameters

| Parameter | Type                 | Description  |
| --------- | -------------------- | ------------ |
| `sources` | `S`                  | 源存储。     |
| `project` | (...`values`) => `R` | 纯投影函数。 |

## Returns

[`ReadableStore`](/api/rxio-admin/interfaces/ReadableStore.md)&lt;`R`&gt;

派生存储。

## Remarks

惰性求值并按输入引用缓存：任一源值的引用没变就返回上一次的结果，
投影结果引用相同则不通知，满足 `useSyncExternalStore` 对快照稳定性的要求。
