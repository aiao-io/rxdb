# CloneEntityClassesOptions

Defined in: [rx/src/entity/clone-entity-classes.ts:114](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/clone-entity-classes.ts#L114)

[cloneEntityClasses](/api/rx/functions/cloneEntityClasses.md) 的选项。

## Properties

### log? \{#log\}

```ts
readonly log?: false;
```

Defined in: [rx/src/entity/clone-entity-classes.ts:121](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/clone-entity-classes.ts#L121)

克隆体不写变更日志（元数据 `log: false`）：新实例的库不建变更日志触发器

#### Remarks

只读检出位的快照库用它：快照是另一条线建立时刻的数据，不在任何分支上，没有变更可记。
