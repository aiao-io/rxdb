---
sidebar_label: 'QueryBuilderServiceOptions⟨T⟩'
---

# QueryBuilderServiceOptions`<T>`

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:13](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L13)

QueryBuilderService 选项

## Extended by

- [`QueryBuilderControllerOptions`](/api/rxio-model-angular/interfaces/QueryBuilderControllerOptions.md)

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Properties

### config? \{#config\}

```ts
config?: QueryBuilderConfig<T>;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L31)

配置选项

---

### fields? \{#fields\}

```ts
fields?: FieldMetadata[];
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L27)

字段元数据

---

### i18n? \{#i18n\}

```ts
i18n?: ModelI18n;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:15](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L15)

文案运行时。

---

### initialQuery? \{#initialquery\}

```ts
initialQuery?: RuleGroup<T>;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L23)

初始 RxDB Query

---

### initialState? \{#initialstate\}

```ts
initialState?: QueryBuilderState<T>;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L19)

初始查询状态

---

### operatorRegistry? \{#operatorregistry\}

```ts
operatorRegistry?: OperatorRegistry;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L35)

自定义操作符注册表

---

### queryConverter? \{#queryconverter\}

```ts
queryConverter?: QueryConverter<T>;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:43](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L43)

自定义转换器

---

### validationService? \{#validationservice\}

```ts
validationService?: ValidationService;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:39](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L39)

自定义校验服务
