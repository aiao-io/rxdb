# aiaoRxPluginQueryCache

```ts
const aiaoRxPluginQueryCache: Plugin<AiaoRxPluginQueryCacheOptions>;
```

Defined in: [packages/rx-plugin-querycache/src/plugin.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-querycache/src/plugin.ts#L50)

QueryCache 读引擎插件工厂。

## Param

**db**

宿主实例

## Example

```ts
import { aiaoRxPluginQueryCache } from '@aiao/rx-plugin-querycache';

rx.use(aiaoRxPluginQueryCache);
```
