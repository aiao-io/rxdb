# rxDBPluginQueryCache

```ts
const rxDBPluginQueryCache: Plugin<RxDBPluginQueryCacheOptions>;
```

Defined in: [rxio-plugin-querycache/src/plugin.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-querycache/src/plugin.ts#L50)

QueryCache 读引擎插件工厂。

## Param

**db**

宿主实例

## Example

```ts
import { rxDBPluginQueryCache } from '@aiao/rxio-plugin-querycache';

rxdb.use(rxDBPluginQueryCache);
```
