# CloneEntityClassesOptions

Defined in: [rxio/src/entity/clone-entity-classes.ts:114](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/clone-entity-classes.ts#L114)

[cloneEntityClasses](/api/rxio/functions/cloneEntityClasses.md) 的选项。

## Properties

### log? \{#log\}

```ts
readonly log?: false;
```

Defined in: [rxio/src/entity/clone-entity-classes.ts:121](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/clone-entity-classes.ts#L121)

克隆体不写变更日志（元数据 `log: false`）：新实例的库不建变更日志触发器

#### Remarks

只读检出位的快照库用它：快照是另一条线建立时刻的数据，不在任何分支上，没有变更可记。
