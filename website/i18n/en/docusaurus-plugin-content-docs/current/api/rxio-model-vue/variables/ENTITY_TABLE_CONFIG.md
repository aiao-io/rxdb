# ENTITY_TABLE_CONFIG

```ts
const ENTITY_TABLE_CONFIG: InjectionKey<EntityTableConfig>;
```

Defined in: [rxio-model-vue/src/entity-table/config.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/entity-table/config.ts#L10)

实体表格配置注入键（对齐 Angular 侧的 `ENTITY_TABLE_CONFIG` DI 令牌）。

应用层通过 `provide(ENTITY_TABLE_CONFIG, { tooltipDelay: 200 })` 提供全局配置；
未提供时使用默认值。
