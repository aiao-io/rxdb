# rxDBPluginQueryCache

```ts
const rxDBPluginQueryCache: Plugin<RxDBPluginQueryCacheOptions>;
```

Defined in: [rx-plugin-querycache/src/plugin.ts:50](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-querycache/src/plugin.ts#L50)

QueryCache 读引擎插件工厂。

## Param

**db**

宿主实例

## Example

```ts
import { rxDBPluginQueryCache } from '@aiao/rx-plugin-querycache';

rxdb.use(rxDBPluginQueryCache);
```
