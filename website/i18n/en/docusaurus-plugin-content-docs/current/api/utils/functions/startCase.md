# startCase()

```ts
function startCase(value): string;
```

Defined in: [utils/src/string/startCase.ts:10](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/string/startCase.ts#L10)

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `value`   | `string` |

## Returns

`string`

## Example

```ts
startCase('--foo-bar'); // => 'Foo Bar'
startCase('fooBar'); // => 'Foo Bar'
startCase('__foo_bar__'); // => 'Foo Bar'
```
