# rxDBPluginSearch

```ts
const rxDBPluginSearch: Plugin<SearchPluginOptions>;
```

Defined in: [rxio-plugin-search/src/plugin.ts:904](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/plugin.ts#L904)

插件工厂；与 `rxDBPluginTrigger` 等同形态。

## Example

```ts
db.use(rxDBPluginSearch, { debounce: 200 });
await db.connect('sqlite-wasm');
await db.searchPlugin.ready;
const handle = db.search('foo bar');
```
