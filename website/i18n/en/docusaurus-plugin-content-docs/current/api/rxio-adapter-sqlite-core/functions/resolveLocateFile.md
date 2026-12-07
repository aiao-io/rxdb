# resolveLocateFile()

```ts
function resolveLocateFile(options?): ((name) => string) | undefined;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts:90](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts#L90)

解析 Emscripten `locateFile` 钩子。

优先级：`locateFile` \> `wasmPath`（包装成函数）\> undefined（用默认相对路径）。

## Parameters

| Parameter  | Type                                                                           | Description |
| ---------- | ------------------------------------------------------------------------------ | ----------- |
| `options?` | [`Oo1LoadOptions`](/api/rxio-adapter-sqlite-core/interfaces/Oo1LoadOptions.md) | 加载选项    |

## Returns

((`name`) => `string`) \| `undefined`

可传给 Emscripten 的 `locateFile` 函数，或 undefined
