# EntityCapabilityContext

Defined in: [rxio-model/dist/entity-capabilities.d.ts:14](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-capabilities.d.ts#L14)

[deriveEntityCapabilities](/api/rxio-model-angular/variables/deriveEntityCapabilities.md) 的实例侧上下文。

## Properties

### grants? \{#grants\}

```ts
readonly grants?: RxDBGrantSnapshot;
```

Defined in: [rxio-model/dist/entity-capabilities.d.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-capabilities.d.ts#L28)

授权快照（`rxdb.grants.snapshot`，US-029）：规则形式的操作按它派生

#### Remarks

没传与快照未取到一样，规则形式一律关闭。界面要随快照变化重算（订阅 `rxdb.grants.snapshot$`）。

---

### readOnly? \{#readonly\}

```ts
readonly readOnly?: boolean;
```

Defined in: [rxio-model/dist/entity-capabilities.d.ts:21](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-capabilities.d.ts#L21)

实体所在的实例是只读的（`rxdb.readOnly`，如只读检出位，US-313）：三项全关。

#### Remarks

只读实例的公开写入口一律抛 `RxDBReadOnlyError`，出了写控件也只会点出一个错误。
