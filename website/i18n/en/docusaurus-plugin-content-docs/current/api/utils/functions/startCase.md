# startCase()

```ts
function startCase(value): string;
```

Defined in: [utils/src/string/startCase.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/utils/src/string/startCase.ts#L10)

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
