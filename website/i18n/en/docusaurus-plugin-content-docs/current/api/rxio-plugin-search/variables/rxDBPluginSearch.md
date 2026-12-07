# rxDBPluginSearch

```ts
const rxDBPluginSearch: Plugin<SearchPluginOptions>;
```

Defined in: [rxio-plugin-search/src/plugin.ts:904](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/plugin.ts#L904)

插件工厂；与 `rxDBPluginTrigger` 等同形态。

## Example

```ts
db.use(rxDBPluginSearch, { debounce: 200 });
await db.connect('sqlite-wasm');
await db.searchPlugin.ready;
const handle = db.search('foo bar');
```
