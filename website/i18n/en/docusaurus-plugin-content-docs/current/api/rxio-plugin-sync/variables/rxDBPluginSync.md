# rxDBPluginSync

```ts
const rxDBPluginSync: Plugin<RxDBPluginSyncOptions>;
```

Defined in: [rxio-plugin-sync/src/plugin.ts:191](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/plugin.ts#L191)

同步插件工厂。

## Param

**db**

宿主实例

## Example

```ts
import { rxDBPluginHistory } from '@aiao/rxio-plugin-history';
import { rxDBPluginSync } from '@aiao/rxio-plugin-sync';

// 顺序随意：宿主按 `inject` 拓扑排序，历史插件一定先装完。
rxdb.use(rxDBPluginSync);
rxdb.use(rxDBPluginHistory);
```
