# describeBoardFailure()

```ts
function describeBoardFailure(error): string;
```

Defined in: [packages/rx-plugin-board/src/write-notifier.ts:35](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/write-notifier.ts#L35)

把任意错误归纳成可展示的原因：稳定错误码优先（`reason` / `code`），不解析 message 文本。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `error`   | `unknown` |

## Returns

`string`
