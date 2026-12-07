# isRxDBEntity()

```ts
function isRxDBEntity<T>(target): target is InstanceType<T>;
```

Defined in: [rxio/src/rxio-utils.ts:116](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-utils.ts#L116)

检查是否为 RxDB 实体。

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter | Type      | Description  |
| --------- | --------- | ------------ |
| `target`  | `unknown` | 要检查的对象 |

## Returns

`target is InstanceType<T>`

是实体返回 `true`，否则返回 `false`

## Remarks

这是**唯一**需要「查不到也不抛」的入口，所以它不走 [getEntityStatus](/api/rxio/functions/getEntityStatus.md)，
自己直接读 `STATUS` 槽位。返回值也从 `target && ...`（假值时把入参原样吐回来）
改成真正的 `boolean`，并声明为类型守卫。
