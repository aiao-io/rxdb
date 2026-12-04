---
sidebar_label: 'QueryBuilderControllerOptions⟨T⟩'
---

# QueryBuilderControllerOptions`<T>`

Defined in: [rx-model/dist/query-builder/services/headless.d.ts:26](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/headless.d.ts#L26)

创建查询状态机的选项。

## Extends

- [`QueryBuilderServiceOptions`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md)&lt;`T`&gt;

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Properties

### config? \{#config\}

```ts
config?: QueryBuilderConfig<T>;
```

Defined in: [rx-model/dist/query-builder/services/query-builder.service.d.ts:31](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/query-builder.service.d.ts#L31)

配置选项

#### Inherited from

[`QueryBuilderServiceOptions`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md).[`config`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md#config)

---

### fields? \{#fields\}

```ts
fields?: FieldMetadata[];
```

Defined in: [rx-model/dist/query-builder/services/query-builder.service.d.ts:27](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/query-builder.service.d.ts#L27)

字段元数据

#### Inherited from

[`QueryBuilderServiceOptions`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md).[`fields`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md#fields)

---

### i18n? \{#i18n\}

```ts
i18n?: ModelI18n;
```

Defined in: [rx-model/dist/query-builder/services/query-builder.service.d.ts:15](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/query-builder.service.d.ts#L15)

文案运行时。

#### Inherited from

[`QueryBuilderServiceOptions`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md).[`i18n`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md#i18n)

---

### initialQuery? \{#initialquery\}

```ts
initialQuery?: RuleGroup<T>;
```

Defined in: [rx-model/dist/query-builder/services/query-builder.service.d.ts:23](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/query-builder.service.d.ts#L23)

初始 RxDB Query

#### Inherited from

[`QueryBuilderServiceOptions`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md).[`initialQuery`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md#initialquery)

---

### initialState? \{#initialstate\}

```ts
initialState?: QueryBuilderState<T>;
```

Defined in: [rx-model/dist/query-builder/services/query-builder.service.d.ts:19](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/query-builder.service.d.ts#L19)

初始查询状态

#### Inherited from

[`QueryBuilderServiceOptions`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md).[`initialState`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md#initialstate)

---

### operatorRegistry? \{#operatorregistry\}

```ts
operatorRegistry?: OperatorRegistry;
```

Defined in: [rx-model/dist/query-builder/services/query-builder.service.d.ts:35](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/query-builder.service.d.ts#L35)

自定义操作符注册表

#### Inherited from

[`QueryBuilderServiceOptions`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md).[`operatorRegistry`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md#operatorregistry)

---

### queryConverter? \{#queryconverter\}

```ts
queryConverter?: QueryConverter<T>;
```

Defined in: [rx-model/dist/query-builder/services/query-builder.service.d.ts:43](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/query-builder.service.d.ts#L43)

自定义转换器

#### Inherited from

[`QueryBuilderServiceOptions`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md).[`queryConverter`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md#queryconverter)

---

### readonly? \{#readonly\}

```ts
readonly readonly?: boolean;
```

Defined in: [rx-model/dist/query-builder/services/headless.d.ts:27](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/headless.d.ts#L27)

---

### validationService? \{#validationservice\}

```ts
validationService?: ValidationService;
```

Defined in: [rx-model/dist/query-builder/services/query-builder.service.d.ts:39](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/services/query-builder.service.d.ts#L39)

自定义校验服务

#### Inherited from

[`QueryBuilderServiceOptions`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md).[`validationService`](/api/rx-model-angular/interfaces/QueryBuilderServiceOptions.md#validationservice)
