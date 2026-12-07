# whereEq()

```ts
function whereEq<F, V>(field, value): object;
```

Defined in: [rxio-plugin-board/src/query.ts:48](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/query.ts#L48)

`field = value` 规则组。

## Type Parameters

| Type Parameter                                       |
| ---------------------------------------------------- |
| <a id="type-parameter-f"></a> `F` _extends_ `string` |
| <a id="type-parameter-v"></a> `V` _extends_ `string` |

## Parameters

| Parameter | Type |
| --------- | ---- |
| `field`   | `F`  |
| `value`   | `V`  |

## Returns

`object`

### combinator

```ts
combinator: 'and';
```

### rules

```ts
rules: object[];
```
