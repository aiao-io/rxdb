# OperatorRegistry

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:23](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L23)

操作符注册表服务
管理可用操作符及其元数据

## Constructors

### Constructor

```ts
new OperatorRegistry(options?): OperatorRegistry;
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:30](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L30)

#### Parameters

| Parameter  | Type                                                                                       | Description          |
| ---------- | ------------------------------------------------------------------------------------------ | -------------------- |
| `options?` | [`OperatorRegistryOptions`](/api/rxio-model-angular/interfaces/OperatorRegistryOptions.md) | 初始注册的操作符集合 |

#### Returns

`OperatorRegistry`

## Accessors

### size \{#size\}

#### Get Signature

```ts
get size(): number;
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:28](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L28)

获取操作符数量

##### Returns

`number`

## Methods

### clear() \{#clear\}

```ts
clear(): void;
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:119](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L119)

清空所有操作符

#### Returns

`void`

---

### get() \{#get\}

```ts
get(key): OperatorDefinition | undefined;
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:66](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L66)

获取操作符定义

#### Parameters

| Parameter | Type                                                                   | Description |
| --------- | ---------------------------------------------------------------------- | ----------- |
| `key`     | [`OperatorName`](/api/rxio-model-angular/type-aliases/OperatorName.md) | 操作符键值  |

#### Returns

[`OperatorDefinition`](/api/rxio-model-angular/interfaces/OperatorDefinition.md) \| `undefined`

操作符定义或 undefined

---

### getAll() \{#getall\}

```ts
getAll(): OperatorDefinition[];
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:72](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L72)

获取所有操作符

#### Returns

[`OperatorDefinition`](/api/rxio-model-angular/interfaces/OperatorDefinition.md)[]

所有操作符定义数组

---

### getForField() \{#getforfield\}

```ts
getForField(field): OperatorDefinition[];
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:92](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L92)

根据字段元数据获取适用的操作符

#### Parameters

| Parameter | Type                                                                   | Description |
| --------- | ---------------------------------------------------------------------- | ----------- |
| `field`   | [`FieldMetadata`](/api/rxio-model-angular/interfaces/FieldMetadata.md) | 字段元数据  |

#### Returns

[`OperatorDefinition`](/api/rxio-model-angular/interfaces/OperatorDefinition.md)[]

适用的操作符数组

---

### getForType() \{#getfortype\}

```ts
getForType(fieldType): OperatorDefinition[];
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:85](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L85)

根据字段类型获取适用的操作符

#### Parameters

| Parameter   | Type                                                                   | Description |
| ----------- | ---------------------------------------------------------------------- | ----------- |
| `fieldType` | [`PropertyType`](/api/rxio-model-angular/type-aliases/PropertyType.md) | 字段类型    |

#### Returns

[`OperatorDefinition`](/api/rxio-model-angular/interfaces/OperatorDefinition.md)[]

适用的操作符数组

#### Example

```typescript
const stringOperators = registry.getForType('string');
// [{ key: '=', ... }, { key: 'contains', ... }, ...]
```

---

### getValueType() \{#getvaluetype\}

```ts
getValueType(operatorKey): "none" | "array" | "range" | "subquery" | "single" | undefined;
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:115](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L115)

获取操作符的值类型

#### Parameters

| Parameter     | Type                                                                   | Description |
| ------------- | ---------------------------------------------------------------------- | ----------- |
| `operatorKey` | [`OperatorName`](/api/rxio-model-angular/type-aliases/OperatorName.md) | 操作符键值  |

#### Returns

`"none"` \| `"array"` \| `"range"` \| `"subquery"` \| `"single"` \| `undefined`

值类型

---

### isOperatorSupportedForField() \{#isoperatorsupportedforfield\}

```ts
isOperatorSupportedForField(operatorKey, field): boolean;
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:108](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L108)

检查操作符是否支持指定字段

#### Parameters

| Parameter     | Type                                                                   | Description |
| ------------- | ---------------------------------------------------------------------- | ----------- |
| `operatorKey` | [`OperatorName`](/api/rxio-model-angular/type-aliases/OperatorName.md) | 操作符键值  |
| `field`       | [`FieldMetadata`](/api/rxio-model-angular/interfaces/FieldMetadata.md) | 字段元数据  |

#### Returns

`boolean`

是否支持

---

### isOperatorSupportedForType() \{#isoperatorsupportedfortype\}

```ts
isOperatorSupportedForType(operatorKey, fieldType): boolean;
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:100](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L100)

检查操作符是否支持指定类型

#### Parameters

| Parameter     | Type                                                                   | Description |
| ------------- | ---------------------------------------------------------------------- | ----------- |
| `operatorKey` | [`OperatorName`](/api/rxio-model-angular/type-aliases/OperatorName.md) | 操作符键值  |
| `fieldType`   | [`PropertyType`](/api/rxio-model-angular/type-aliases/PropertyType.md) | 字段类型    |

#### Returns

`boolean`

是否支持

---

### register() \{#register\}

```ts
register(operator): void;
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:46](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L46)

注册新操作符

#### Parameters

| Parameter  | Type                                                                             | Description |
| ---------- | -------------------------------------------------------------------------------- | ----------- |
| `operator` | [`OperatorDefinition`](/api/rxio-model-angular/interfaces/OperatorDefinition.md) | 操作符定义  |

#### Returns

`void`

#### Example

```typescript
registry.register({
  key: 'contains',
  label: '包含',
  applicableTypes: ['string'],
  valueType: 'single'
});
```

---

### registerMany() \{#registermany\}

```ts
registerMany(operators): void;
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:52](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L52)

批量注册操作符

#### Parameters

| Parameter   | Type                                                                               | Description    |
| ----------- | ---------------------------------------------------------------------------------- | -------------- |
| `operators` | [`OperatorDefinition`](/api/rxio-model-angular/interfaces/OperatorDefinition.md)[] | 操作符定义数组 |

#### Returns

`void`

---

### reset() \{#reset\}

```ts
reset(): void;
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:123](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L123)

重置为默认操作符

#### Returns

`void`

---

### unregister() \{#unregister\}

```ts
unregister(key): boolean;
```

Defined in: [rxio-model/dist/query-builder/services/operator-registry.service.d.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/operator-registry.service.d.ts#L59)

移除操作符

#### Parameters

| Parameter | Type                                                                   | Description |
| --------- | ---------------------------------------------------------------------- | ----------- |
| `key`     | [`OperatorName`](/api/rxio-model-angular/type-aliases/OperatorName.md) | 操作符键值  |

#### Returns

`boolean`

是否成功移除
