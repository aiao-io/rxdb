# ValidationService

Defined in: [rx-model/dist/query-builder/services/validation.service.d.ts:50](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/validation.service.d.ts#L50)

校验服务
负责验证 QueryBuilder 规则和值

## Constructors

### Constructor

```ts
new ValidationService(options?): ValidationService;
```

Defined in: [rx-model/dist/query-builder/services/validation.service.d.ts:55](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/validation.service.d.ts#L55)

#### Parameters

| Parameter  | Type                                                                                       | Description                  |
| ---------- | ------------------------------------------------------------------------------------------ | ---------------------------- |
| `options?` | [`ValidationServiceOptions`](/api/rx-model-angular/interfaces/ValidationServiceOptions.md) | 校验服务配置（自定义规则等） |

#### Returns

`ValidationService`

## Methods

### getRules() \{#getrules\}

```ts
getRules(): ValidationRule[];
```

Defined in: [rx-model/dist/query-builder/services/validation.service.d.ts:75](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/validation.service.d.ts#L75)

获取所有校验规则

#### Returns

[`ValidationRule`](/api/rx-model-angular/interfaces/ValidationRule.md)[]

---

### registerRule() \{#registerrule\}

```ts
registerRule(rule): void;
```

Defined in: [rx-model/dist/query-builder/services/validation.service.d.ts:67](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/validation.service.d.ts#L67)

注册自定义校验规则

#### Parameters

| Parameter | Type                                                                   |
| --------- | ---------------------------------------------------------------------- |
| `rule`    | [`ValidationRule`](/api/rx-model-angular/interfaces/ValidationRule.md) |

#### Returns

`void`

---

### unregisterRule() \{#unregisterrule\}

```ts
unregisterRule(name): boolean;
```

Defined in: [rx-model/dist/query-builder/services/validation.service.d.ts:71](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/validation.service.d.ts#L71)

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

Defined in: [rx-model/dist/query-builder/services/validation.service.d.ts:63](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/validation.service.d.ts#L63)

校验整个规则组

#### Parameters

| Parameter | Type                                                                                        |
| --------- | ------------------------------------------------------------------------------------------- |
| `group`   | [`ValidationGroupInput`](/api/rx-model-angular/type-aliases/ValidationGroupInput.md)        |
| `fields`  | `Map`&lt;`string`, [`FieldMetadata`](/api/rx-model-angular/interfaces/FieldMetadata.md)&gt; |

#### Returns

[`ValidationResult`](/api/rx-model-angular/interfaces/ValidationResult.md)

---

### validateRule() \{#validaterule\}

```ts
validateRule(rule, field): ValidationResult;
```

Defined in: [rx-model/dist/query-builder/services/validation.service.d.ts:59](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/validation.service.d.ts#L59)

校验单条规则

#### Parameters

| Parameter | Type                                                                 |
| --------- | -------------------------------------------------------------------- |
| `rule`    | `ValidationRuleInput`                                                |
| `field`   | [`FieldMetadata`](/api/rx-model-angular/interfaces/FieldMetadata.md) |

#### Returns

[`ValidationResult`](/api/rx-model-angular/interfaces/ValidationResult.md)
