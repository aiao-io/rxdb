# unenvelopePlaintextPatches

```ts
const unenvelopePlaintextPatches: (args) => Promise<Record<string, unknown>>;
```

Defined in: [rxio-adapter-encrypted/dist/encrypt-patch.d.ts:19](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/dist/encrypt-patch.d.ts#L19)

`envelopePlaintextPatches` 的逆操作：将顶层信封字符串解密回明文。
应用于 undo/redo 的 `inversePatch` 时使用。

## Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `args`    | [`PatchWalkArgs`](/api/rxio-adapter-encrypted/interfaces/PatchWalkArgs.md) |

## Returns

`Promise`&lt;`Record`&lt;`string`, `unknown`&gt;&gt;
