# CommitEncryptedAtRestRecognizer

```ts
type CommitEncryptedAtRestRecognizer = (value) => boolean;
```

Defined in: [packages/rx-plugin-working-tree/src/commit/commit-codec.ts:85](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/commit/commit-codec.ts#L85)

判定一个值是否已处于「加密后的落库形态」。

## Parameters

| Parameter | Type      | Description                                            |
| --------- | --------- | ------------------------------------------------------ |
| `value`   | `unknown` | 落库列里的值；调用方保证它既非 `null` 也非 `undefined` |

## Returns

`boolean`

是落库形态返回 `true`

## Remarks

真实实现是 `@aiao/rx-adapter-encrypted` 的 `isEnvelope`。收成回调而不是在本包里
认形状的理由见本文件 fileoverview「判定器由调用方注入」。
