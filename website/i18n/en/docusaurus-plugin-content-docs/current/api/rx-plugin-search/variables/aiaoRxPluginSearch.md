# aiaoRxPluginSearch

```ts
const aiaoRxPluginSearch: Plugin<SearchPluginOptions>;
```

Defined in: [packages/rx-plugin-search/src/plugin.ts:904](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/plugin.ts#L904)

插件工厂；与 `aiaoRxPluginTrigger` 等同形态。

## Example

```ts
db.use(aiaoRxPluginSearch, { debounce: 200 });
await db.connect('sqlite-wasm');
await db.searchPlugin.ready;
const handle = db.search('foo bar');
```
