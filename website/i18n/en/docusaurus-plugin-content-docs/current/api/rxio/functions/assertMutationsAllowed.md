# assertMutationsAllowed()

```ts
function assertMutationsAllowed(options): void;
```

Defined in: [rxio/src/entity/entity-permissions.ts:260](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-permissions.ts#L260)

批量公开写入口的整批预检

## Parameters

| Parameter | Type                                                           | Description                                        |
| --------- | -------------------------------------------------------------- | -------------------------------------------------- |
| `options` | [`RxDBMutationsMap`](/api/rxio/interfaces/RxDBMutationsMap.md) | `mutations()` 的入参；三组里出现的实体类都参与判定 |

## Returns

`void`

## Throws

[PermissionDeniedError](/api/rxio/classes/PermissionDeniedError.md) 任一违规即整批拒绝，清单列出全部违规

## Remarks

只读元数据、同步完成，所以在任何写发出之前就有结论——与 QueryCache 批次逐条写、
本身不原子这件事无关。空集合的组不算：没有要写的行，就没有要拒绝的写。
