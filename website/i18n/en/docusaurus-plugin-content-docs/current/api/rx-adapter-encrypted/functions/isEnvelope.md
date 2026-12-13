# isEnvelope()

```ts
function isEnvelope(text): text is string;
```

Defined in: [packages/rx-adapter-encrypted/src/envelope.ts:180](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-encrypted/src/envelope.ts#L180)

轻量判断：该字符串是否「看起来」像个信封，但不去解码？

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `text`    | `unknown` |

## Returns

`text is string`
