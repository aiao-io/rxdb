# unenvelopePlaintextPatches()

```ts
function unenvelopePlaintextPatches(args): Promise<Record<string, unknown>>;
```

Defined in: [rx-adapter-encrypted/src/encrypt-patch.ts:51](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-encrypted/src/encrypt-patch.ts#L51)

`envelopePlaintextPatches` 的逆操作：将顶层信封字符串解密回明文。
应用于 undo/redo 的 `inversePatch` 时使用。

## Parameters

| Parameter | Type                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `args`    | [`PatchWalkArgs`](/api/rx-adapter-encrypted/interfaces/PatchWalkArgs.md) |

## Returns

`Promise`&lt;`Record`&lt;`string`, `unknown`&gt;&gt;
