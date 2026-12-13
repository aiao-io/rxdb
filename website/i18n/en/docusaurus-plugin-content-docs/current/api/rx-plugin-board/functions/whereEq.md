# whereEq()

```ts
function whereEq<F, V>(field, value): object;
```

Defined in: [packages/rx-plugin-board/src/query.ts:48](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/query.ts#L48)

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
