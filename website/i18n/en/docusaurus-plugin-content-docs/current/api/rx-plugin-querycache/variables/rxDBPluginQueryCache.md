# rxDBPluginQueryCache

```ts
const rxDBPluginQueryCache: Plugin<RxDBPluginQueryCacheOptions>;
```

Defined in: [rx-plugin-querycache/src/plugin.ts:50](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-querycache/src/plugin.ts#L50)

QueryCache 读引擎插件工厂。

## Param

**db**

宿主实例

## Example

```ts
import { rxDBPluginQueryCache } from '@aiao/rx-plugin-querycache';

rxdb.use(rxDBPluginQueryCache);
```
