# startCase()

```ts
function startCase(value): string;
```

Defined in: [packages/utils/src/string/startCase.ts:10](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/string/startCase.ts#L10)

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
