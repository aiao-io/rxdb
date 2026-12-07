# inRule()

```ts
function inRule<F, V>(field, values): object;
```

Defined in: [rxio-plugin-board/src/query.ts:23](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/query.ts#L23)

`field IN [...]` 规则。

## Type Parameters

| Type Parameter                                       |
| ---------------------------------------------------- |
| <a id="type-parameter-f"></a> `F` _extends_ `string` |
| <a id="type-parameter-v"></a> `V` _extends_ `string` |

## Parameters

| Parameter | Type           |
| --------- | -------------- |
| `field`   | `F`            |
| `values`  | readonly `V`[] |

## Returns

`object`

### field

```ts
field: F;
```

### operator

```ts
operator: 'in';
```

### value

```ts
value: V[];
```
