# HttpAuthHook

```ts
type HttpAuthHook = () => 
  | Record<string, string>
  | Promise<Record<string, string>>;
```

Defined in: [rx-adapter-http/src/http.interface.ts:257](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-http/src/http.interface.ts#L257)

auth hook：注入 token / header。

## Returns

  \| `Record`&lt;`string`, `string`&gt;
  \| `Promise`&lt;`Record`&lt;`string`, `string`&gt;&gt;

## Remarks

由适配器**在发请求前**调用，因此「hook 抛错则请求不发出」可由本包担保（AC#16）。
本包不内置 OAuth 流程。
