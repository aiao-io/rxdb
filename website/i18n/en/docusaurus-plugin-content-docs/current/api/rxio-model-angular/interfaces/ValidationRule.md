# ValidationRule

Defined in: [rxio-model/dist/query-builder/models/validation.interface.d.ts:6](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/validation.interface.d.ts#L6)

验证规则

## Properties

### appliesTo? \{#appliesto\}

```ts
appliesTo?: PropertyType[];
```

Defined in: [rxio-model/dist/query-builder/models/validation.interface.d.ts:14](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/validation.interface.d.ts#L14)

适用的字段类型（可选，undefined 表示适用于所有类型）

---

### message \{#message\}

```ts
message: string;
```

Defined in: [rxio-model/dist/query-builder/models/validation.interface.d.ts:18](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/validation.interface.d.ts#L18)

错误消息

---

### messageKey? \{#messagekey\}

```ts
messageKey?: string;
```

Defined in: [rxio-model/dist/query-builder/models/validation.interface.d.ts:20](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/validation.interface.d.ts#L20)

内置文案目录键。

---

### name \{#name\}

```ts
name: string;
```

Defined in: [rxio-model/dist/query-builder/models/validation.interface.d.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/validation.interface.d.ts#L10)

规则名称

---

### validate \{#validate\}

```ts
validate: context => boolean;
```

Defined in: [rxio-model/dist/query-builder/models/validation.interface.d.ts:25](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/models/validation.interface.d.ts#L25)

验证函数

#### Parameters

| Parameter | Type                                                                           |
| --------- | ------------------------------------------------------------------------------ |
| `context` | [`ValidationContext`](/api/rxio-model-angular/interfaces/ValidationContext.md) |

#### Returns

`boolean`

true 表示通过，false 表示失败
