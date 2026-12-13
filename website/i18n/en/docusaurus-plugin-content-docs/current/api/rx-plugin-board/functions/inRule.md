# inRule()

```ts
function inRule<F, V>(field, values): object;
```

Defined in: [packages/rx-plugin-board/src/query.ts:23](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/query.ts#L23)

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
