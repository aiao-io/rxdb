# unenvelopePlaintextPatches()

```ts
function unenvelopePlaintextPatches(args): Promise<Record<string, unknown>>;
```

Defined in: [rxio-adapter-encrypted/src/encrypt-patch.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-encrypted/src/encrypt-patch.ts#L51)

`envelopePlaintextPatches` 的逆操作：将顶层信封字符串解密回明文。
应用于 undo/redo 的 `inversePatch` 时使用。

## Parameters

| Parameter | Type                                                                       |
| --------- | -------------------------------------------------------------------------- |
| `args`    | [`PatchWalkArgs`](/api/rxio-adapter-encrypted/interfaces/PatchWalkArgs.md) |

## Returns

`Promise`&lt;`Record`&lt;`string`, `unknown`&gt;&gt;
