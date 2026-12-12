# rxDBPluginSearch

```ts
const rxDBPluginSearch: Plugin<SearchPluginOptions>;
```

Defined in: [rx-plugin-search/src/plugin.ts:904](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-search/src/plugin.ts#L904)

插件工厂；与 `rxDBPluginTrigger` 等同形态。

## Example

```ts
db.use(rxDBPluginSearch, { debounce: 200 });
await db.connect('sqlite-wasm');
await db.searchPlugin.ready;
const handle = db.search('foo bar');
```
