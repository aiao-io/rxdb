# QueryRuleComponent

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:77](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L77)

单条查询规则组件

## Description

显示一条查询规则的编辑界面：

- 字段选择器
- 操作符选择器
- 值输入框
- 删除按钮

## Constructors

### Constructor

```ts
new QueryRuleComponent(): QueryRuleComponent;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:178](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L178)

#### Returns

`QueryRuleComponent`

## Properties

### currentEnumOptions \{#currentenumoptions\}

```ts
readonly currentEnumOptions: Signal<unknown[]>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:132](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L132)

---

### currentField \{#currentfield\}

```ts
readonly currentField: Signal<FieldMetadata | undefined>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:126](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L126)

---

### currentFieldType \{#currentfieldtype\}

```ts
readonly currentFieldType: Signal<PropertyType>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:131](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L131)

---

### currentRelationFields \{#currentrelationfields\}

```ts
readonly currentRelationFields: Signal<FieldMetadata[]>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:135](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L135)

当前字段的关系目标实体字段列表

---

### errors \{#errors\}

```ts
readonly errors: InputSignal<ValidationError[]>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:88](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L88)

---

### errorTooltip \{#errortooltip\}

```ts
readonly errorTooltip: Signal<string>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:103](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L103)

---

### fieldAsString \{#fieldasstring\}

```ts
readonly fieldAsString: Signal<string>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:93](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L93)

---

### fields \{#fields\}

```ts
readonly fields: InputSignal<FieldMetadata[]>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:87](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L87)

---

### fieldSelectorInputs \{#fieldselectorinputs\}

```ts
readonly fieldSelectorInputs: Signal<{
  fieldChangeFn: (field) => void;
  fields: FieldMetadata[];
  selectedField: string;
}>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:143](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L143)

NgComponentOutlet inputs：字段选择器（fieldChangeCb 是 lazy 引用，声明顺序不影响运行时）

---

### isExistsOperator \{#isexistsoperator\}

```ts
readonly isExistsOperator: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:108](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L108)

---

### isNoValueOperator \{#isnovalueoperator\}

```ts
readonly isNoValueOperator: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:109](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L109)

---

### operatorSelectorInputs \{#operatorselectorinputs\}

```ts
readonly operatorSelectorInputs: Signal<{
  fieldMetadata: FieldMetadata | undefined;
  fieldType: PropertyType;
  operatorChangeFn: (op) => void;
  selectedOperator: string;
}>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:150](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L150)

NgComponentOutlet inputs：操作符选择器

---

### remove \{#remove\}

```ts
readonly remove: OutputEmitterRef<void>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:91](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L91)

---

### rule \{#rule\}

```ts
readonly rule: InputSignal<UIRuleWithWhere>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:86](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L86)

---

### ruleErrors \{#ruleerrors\}

```ts
readonly ruleErrors: Signal<ValidationError[]>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:94](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L94)

---

### ruleWhere \{#rulewhere\}

```ts
readonly ruleWhere: Signal<
  | QueryBuilderRuleGroup<Record<string, unknown>>
  | undefined>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:140](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L140)

规则的 where 子查询

---

### showSubquery \{#showsubquery\}

```ts
readonly showSubquery: WritableSignal<boolean>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:112](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L112)

子查询面板是否展开（已有 where 规则时自动展开）

---

### subqueryVisible \{#subqueryvisible\}

```ts
readonly subqueryVisible: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:118](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L118)

当规则的 where 已有内容时自动展开。
使用 computed 包装监听 rule().where，在显示按钮前检查。

---

### theme \{#theme\}

```ts
protected readonly theme: QueryBuilderTheme;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:84](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L84)

注入的主题（回退到默认主题）

---

### update \{#update\}

```ts
readonly update: OutputEmitterRef<{
  id: string;
  updates: Partial<UIRuleWithWhere>;
}>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:90](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L90)

---

### valueInputInputs \{#valueinputinputs\}

```ts
readonly valueInputInputs: Signal<{
  enumOptions: unknown[];
  errorMessage: string;
  fieldType: PropertyType;
  operator: string;
  relationFields: FieldMetadata[];
  value: unknown;
  valueChangeFn: (value) => void;
  where:   | QueryBuilderRuleGroup<Record<string, unknown>>
     | undefined;
  whereChangeFn: (where) => void;
}>;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:158](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L158)

NgComponentOutlet inputs：值输入

## Accessors

### modelI18n \{#modeli18n\}

#### Get Signature

```ts
get modelI18n(): ModelI18n;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:174](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L174)

##### Returns

[`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md)

---

### t \{#t\}

#### Get Signature

```ts
get t(): (key, params?) => string;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:171](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L171)

子条件清空/全部删除时自动收起面板并恢复 +子条件 按钮

##### Returns

(`key`, `params?`) => `string`

## Methods

### onAddSubcondition() \{#onaddsubcondition\}

```ts
onAddSubcondition(): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:207](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L207)

添加子条件：展开面板并创建一条默认子规则

#### Returns

`void`

---

### onFieldChange() \{#onfieldchange\}

```ts
onFieldChange(fieldName): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:190](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L190)

字段变更

#### Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `fieldName` | `string` |

#### Returns

`void`

---

### onOperatorChange() \{#onoperatorchange\}

```ts
onOperatorChange(operator): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:232](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L232)

操作符变更

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `operator` | `string` |

#### Returns

`void`

---

### onRemove() \{#onremove\}

```ts
onRemove(): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:261](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L261)

删除规则

#### Returns

`void`

---

### onValueChange() \{#onvaluechange\}

```ts
onValueChange(value): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:245](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L245)

值变更

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `value`   | `unknown` |

#### Returns

`void`

---

### onWhereChange() \{#onwherechange\}

```ts
onWhereChange(where): void;
```

Defined in: [rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts:253](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/query-rule/query-rule.component.ts#L253)

子查询条件变更

#### Parameters

| Parameter | Type                                                                                                                                                |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `where`   | \| [`QueryBuilderRuleGroup`](/api/rxio-model-angular/interfaces/QueryBuilderRuleGroup.md)&lt;`Record`&lt;`string`, `unknown`&gt;&gt; \| `undefined` |

#### Returns

`void`
