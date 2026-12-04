# isEnvelope()

```ts
function isEnvelope(text): text is string;
```

Defined in: [rx-adapter-encrypted/src/envelope.ts:180](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-encrypted/src/envelope.ts#L180)

轻量判断：该字符串是否「看起来」像个信封，但不去解码？

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `text`    | `unknown` |

## Returns

`text is string`
