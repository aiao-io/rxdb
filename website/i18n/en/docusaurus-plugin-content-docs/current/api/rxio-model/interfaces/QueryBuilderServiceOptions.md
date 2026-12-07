---
sidebar_label: 'QueryBuilderServiceOptions⟨T⟩'
---

# QueryBuilderServiceOptions`<T>`

Defined in: [rxio-model/src/query-builder/services/query-builder.service.ts:28](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/services/query-builder.service.ts#L28)

QueryBuilderService 选项

## Extended by

- [`QueryBuilderControllerOptions`](/api/rxio-model/interfaces/QueryBuilderControllerOptions.md)

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Properties

### config? \{#config\}

```ts
config?: QueryBuilderConfig<T>;
```

Defined in: [rxio-model/src/query-builder/services/query-builder.service.ts:49](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/services/query-builder.service.ts#L49)

配置选项

---

### fields? \{#fields\}

```ts
fields?: FieldMetadata[];
```

Defined in: [rxio-model/src/query-builder/services/query-builder.service.ts:44](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/services/query-builder.service.ts#L44)

字段元数据

---

### i18n? \{#i18n\}

```ts
i18n?: ModelI18n;
```

Defined in: [rxio-model/src/query-builder/services/query-builder.service.ts:30](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/services/query-builder.service.ts#L30)

文案运行时。

---

### initialQuery? \{#initialquery\}

```ts
initialQuery?: RuleGroup<T>;
```

Defined in: [rxio-model/src/query-builder/services/query-builder.service.ts:39](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/services/query-builder.service.ts#L39)

初始 RxDB Query

---

### initialState? \{#initialstate\}

```ts
initialState?: QueryBuilderState<T>;
```

Defined in: [rxio-model/src/query-builder/services/query-builder.service.ts:34](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/services/query-builder.service.ts#L34)

初始查询状态

---

### operatorRegistry? \{#operatorregistry\}

```ts
operatorRegistry?: OperatorRegistry;
```

Defined in: [rxio-model/src/query-builder/services/query-builder.service.ts:54](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/services/query-builder.service.ts#L54)

自定义操作符注册表

---

### queryConverter? \{#queryconverter\}

```ts
queryConverter?: QueryConverter<T>;
```

Defined in: [rxio-model/src/query-builder/services/query-builder.service.ts:64](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/services/query-builder.service.ts#L64)

自定义转换器

---

### validationService? \{#validationservice\}

```ts
validationService?: ValidationService;
```

Defined in: [rxio-model/src/query-builder/services/query-builder.service.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/services/query-builder.service.ts#L59)

自定义校验服务
