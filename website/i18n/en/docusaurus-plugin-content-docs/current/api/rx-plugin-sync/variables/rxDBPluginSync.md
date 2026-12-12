# rxDBPluginSync

```ts
const rxDBPluginSync: Plugin<RxDBPluginSyncOptions>;
```

Defined in: [rx-plugin-sync/src/plugin.ts:191](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-sync/src/plugin.ts#L191)

同步插件工厂。

## Param

**db**

宿主实例

## Example

```ts
import { rxDBPluginHistory } from '@aiao/rx-plugin-history';
import { rxDBPluginSync } from '@aiao/rx-plugin-sync';

// 顺序随意：宿主按 `inject` 拓扑排序，历史插件一定先装完。
rxdb.use(rxDBPluginSync);
rxdb.use(rxDBPluginHistory);
```
