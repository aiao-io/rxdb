# isEnvelope()

```ts
function isEnvelope(text): text is string;
```

Defined in: [rxio-adapter-encrypted/src/envelope.ts:180](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-encrypted/src/envelope.ts#L180)

轻量判断：该字符串是否「看起来」像个信封，但不去解码？

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `text`    | `unknown` |

## Returns

`text is string`
