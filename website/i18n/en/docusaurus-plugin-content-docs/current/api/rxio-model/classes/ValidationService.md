# ValidationService

Defined in: [rxio-model/src/query-builder/services/validation.service.ts:101](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/validation.service.ts#L101)

校验服务
负责验证 QueryBuilder 规则和值

## Constructors

### Constructor

```ts
new ValidationService(options?): ValidationService;
```

Defined in: [rxio-model/src/query-builder/services/validation.service.ts:107](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/validation.service.ts#L107)

#### Parameters

| Parameter  | Type                                                                                 | Description                  |
| ---------- | ------------------------------------------------------------------------------------ | ---------------------------- |
| `options?` | [`ValidationServiceOptions`](/api/rxio-model/interfaces/ValidationServiceOptions.md) | 校验服务配置（自定义规则等） |

#### Returns

`ValidationService`

## Methods

### getRules() \{#getrules\}

```ts
getRules(): ValidationRule[];
```

Defined in: [rxio-model/src/query-builder/services/validation.service.ts:274](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/validation.service.ts#L274)

获取所有校验规则

#### Returns

[`ValidationRule`](/api/rxio-model/interfaces/ValidationRule.md)[]

---

### registerRule() \{#registerrule\}

```ts
registerRule(rule): void;
```

Defined in: [rxio-model/src/query-builder/services/validation.service.ts:260](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/validation.service.ts#L260)

注册自定义校验规则

#### Parameters

| Parameter | Type                                                             |
| --------- | ---------------------------------------------------------------- |
| `rule`    | [`ValidationRule`](/api/rxio-model/interfaces/ValidationRule.md) |

#### Returns

`void`

---

### unregisterRule() \{#unregisterrule\}

```ts
unregisterRule(name): boolean;
```

Defined in: [rxio-model/src/query-builder/services/validation.service.ts:267](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/validation.service.ts#L267)

移除校验规则

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `name`    | `string` |

#### Returns

`boolean`

---

### validateGroup() \{#validategroup\}

```ts
validateGroup(group, fields): ValidationResult;
```

Defined in: [rxio-model/src/query-builder/services/validation.service.ts:224](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/validation.service.ts#L224)

校验整个规则组

#### Parameters

| Parameter | Type                                                                                  |
| --------- | ------------------------------------------------------------------------------------- |
| `group`   | [`ValidationGroupInput`](/api/rxio-model/type-aliases/ValidationGroupInput.md)        |
| `fields`  | `Map`&lt;`string`, [`FieldMetadata`](/api/rxio-model/interfaces/FieldMetadata.md)&gt; |

#### Returns

[`ValidationResult`](/api/rxio-model/interfaces/ValidationResult.md)

---

### validateRule() \{#validaterule\}

```ts
validateRule(rule, field): ValidationResult;
```

Defined in: [rxio-model/src/query-builder/services/validation.service.ts:124](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/validation.service.ts#L124)

校验单条规则

#### Parameters

| Parameter | Type                                                           |
| --------- | -------------------------------------------------------------- |
| `rule`    | `ValidationRuleInput`                                          |
| `field`   | [`FieldMetadata`](/api/rxio-model/interfaces/FieldMetadata.md) |

#### Returns

[`ValidationResult`](/api/rxio-model/interfaces/ValidationResult.md)
