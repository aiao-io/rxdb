# aiaoRxPluginSync

```ts
const aiaoRxPluginSync: Plugin<AiaoRxPluginSyncOptions>;
```

Defined in: [packages/rx-plugin-sync/src/plugin.ts:198](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/plugin.ts#L198)

同步插件工厂。

## Param

**db**

宿主实例

## Example

```ts
import { aiaoRxPluginHistory } from '@aiao/rx-plugin-history';
import { aiaoRxPluginSync } from '@aiao/rx-plugin-sync';

// 顺序随意：宿主按 `inject` 拓扑排序，历史插件一定先装完。
rx.use(aiaoRxPluginSync);
rx.use(aiaoRxPluginHistory);
```
