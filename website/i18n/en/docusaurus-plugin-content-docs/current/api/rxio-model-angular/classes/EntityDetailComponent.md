# EntityDetailComponent

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:98](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L98)

Tab 式实体详情组件：基础表单 Tab + 每个一对多/多对多关系一个表格 Tab；
create 模式先生成内存草稿实体，校验通过并保存时才落库；
edit 模式按 `entityId`（路由输入或 DIALOG_DATA）从 Repository 加载实例，保存时内部落库。
关系 Tab 内嵌的实体列表可继续打开子实体详情对话框（套娃），由 `editChain` 阻断环。

## Constructors

### Constructor

```ts
new EntityDetailComponent(): EntityDetailComponent;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:369](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L369)

#### Returns

`EntityDetailComponent`

## Properties

### activeRelationName \{#activerelationname\}

```ts
readonly activeRelationName: Signal<string | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:293](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L293)

当前活动关系 tab 的 relationName（用于子实体注册关系）

---

### activeTab \{#activetab\}

```ts
readonly activeTab: Signal<DetailTab | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:316](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L316)

---

### activeTabKey \{#activetabkey\}

```ts
readonly activeTabKey: WritableSignal<string>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:311](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L311)

---

### creationChain \{#creationchain\}

```ts
readonly creationChain: Signal<string[]>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:280](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L280)

创建链路：当前实体 + 祖先链路，传递给子 entity-list 以阻断循环创建（祖先链路 input 优先，缺省回退 DIALOG_DATA）

---

### creationChainInput \{#creationchaininput\}

```ts
readonly creationChainInput: InputSignal<string[] | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:245](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L245)

祖先创建链路（实体类型 `namespace:name`）的 input，用于阻断循环创建。

#### Remarks

绑定名是 `creationChain`，与 React / Vue 的同名 prop 对齐；同名类成员 `creationChain`
是追加了当前实体之后的有效链路（main 起就公开），所以 input 以别名声明。

---

### delegateSave \{#delegatesave\}

```ts
readonly delegateSave: InputSignal<boolean | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:237](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L237)

委托保存：不创建草稿实体，仅 emit formSubmitted 让调用方处理

---

### dialogTitle \{#dialogtitle\}

```ts
readonly dialogTitle: Signal<string>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:272](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L272)

弹框标题

---

### draftEntitySignal \{#draftentitysignal\}

```ts
readonly draftEntitySignal: WritableSignal<EntityInstance | null>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:259](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L259)

暴露草稿实体给模板（关系 tab 的 entity-list 需要）

---

### draftFormData \{#draftformdata\}

```ts
readonly draftFormData: WritableSignal<EntityFormData>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:256](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L256)

当前表单编辑数据（create 模式下跟踪用户输入）

---

### editChain \{#editchain\}

```ts
readonly editChain: Signal<string[]>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:290](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L290)

已打开详情对话框的记录 id 栈（input 优先，缺省回退 DIALOG_DATA，含当前记录），关系 tab 列表据此阻断无限套娃

---

### editChainInput \{#editchaininput\}

```ts
readonly editChainInput: InputSignal<string[] | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:231](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L231)

已打开详情对话框的记录 id 栈（含当前记录）的 input。

#### Remarks

绑定名是 `editChain`，与 React / Vue 的同名 prop 对齐；同名类成员 `editChain`
是 input 与 DIALOG_DATA 合并后的有效值（main 起就公开），所以 input 以别名声明。

---

### entityId \{#entityid\}

```ts
readonly entityId: InputSignal<string | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:213](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L213)

---

### fieldChanged \{#fieldchanged\}

```ts
readonly fieldChanged: OutputEmitterRef<FormFieldChangeEvent>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:249](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L249)

---

### fixedFormData \{#fixedformdata\}

```ts
readonly fixedFormData: InputSignal<EntityFormData | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:234](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L234)

预填充的外键数据（不可编辑），用于级联新增场景

---

### formCancelled \{#formcancelled\}

```ts
readonly formCancelled: OutputEmitterRef<void>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:248](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L248)

---

### formData \{#formdata\}

```ts
readonly formData: InputSignal<EntityFormData | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:221](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L221)

---

### formErrors \{#formerrors\}

```ts
readonly formErrors: WritableSignal<FormValidationResult | null>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:262](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L262)

校验错误面板：最近一次提交的校验结果（React/Vue 同语义，US-104）。

---

### formFields \{#formfields\}

```ts
readonly formFields: InputSignal<FormFieldConfig[] | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:220](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L220)

---

### formMode \{#formmode\}

```ts
readonly formMode: InputSignal<FormMode | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:222](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L222)

---

### formSubmitted \{#formsubmitted\}

```ts
readonly formSubmitted: OutputEmitterRef<EntityFormData>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:247](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L247)

---

### isCreateMode \{#iscreatemode\}

```ts
readonly isCreateMode: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:253](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L253)

是否使用外部保存模式（create 模式下，保存/取消按钮在 tabs 下面，而非 form 内）

---

### isEditPending \{#iseditpending\}

```ts
protected readonly isEditPending: Signal<boolean>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:206](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L206)

编辑目标未就绪（查询未发射或已失败）：拦截提交，表单内部动作隐藏，tabs 下方只留取消。
没有注入数据库时无从加载，`entityId` 只随表单数据透传，不算等待。

---

### loadError \{#loaderror\}

```ts
protected readonly loadError: Signal<string | null>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:200](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L200)

加载失败原因（编辑实体查询报错）：实体未就绪期间只剩取消可用，原因需可见。

---

### metadata \{#metadata\}

```ts
readonly metadata: InputSignal<
  | Readonly<EntityMetadataType>
  | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:219](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L219)

---

### name \{#name\}

```ts
readonly name: InputSignal<string | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:212](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L212)

---

### namespace \{#namespace\}

```ts
readonly namespace: InputSignal<string | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:211](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L211)

---

### parentEntityForRelation \{#parententityforrelation\}

```ts
readonly parentEntityForRelation: Signal<EntityInstance | null>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:267](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L267)

父实体（草稿或已保存实例），用于关系 tab 的 entity-list

---

### relatedEntityProvider \{#relatedentityprovider\}

```ts
readonly relatedEntityProvider: InputSignal<
  | RelatedEntityProvider
  | undefined>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:223](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L223)

---

### saveError \{#saveerror\}

```ts
readonly saveError: WritableSignal<string | null>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:264](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L264)

保存失败原因（校验错误以外的落库错误）。

---

### tabGroupName \{#tabgroupname\}

```ts
readonly tabGroupName: string;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:216](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L216)

唯一的 radio group name，避免多个 EntityDetailComponent 实例之间的 radio 冲突

---

### tabs \{#tabs\}

```ts
readonly tabs: Signal<DetailTab[]>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:298](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L298)

---

### validationErrors \{#validationerrors\}

```ts
readonly validationErrors: OutputEmitterRef<FormValidationResult>;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:250](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L250)

## Accessors

### delegateSaveValue \{#delegatesavevalue\}

#### Get Signature

```ts
get delegateSaveValue(): boolean;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:358](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L358)

是否委托保存（input 优先，缺省回退 DIALOG_DATA）

##### Returns

`boolean`

---

### displayedFormErrors \{#displayedformerrors\}

#### Get Signature

```ts
get displayedFormErrors(): FormValidationResult | null;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:335](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L335)

##### Returns

[`FormValidationResult`](/api/rxio-model-angular/interfaces/FormValidationResult.md) \| `null`

---

### fixedFormDataValue \{#fixedformdatavalue\}

#### Get Signature

```ts
get fixedFormDataValue(): EntityFormData | undefined;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:353](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L353)

预填充外键数据（input 优先，缺省回退 DIALOG_DATA）

##### Returns

[`EntityFormData`](/api/rxio-model-angular/interfaces/EntityFormData.md) \| `undefined`

---

### formDataValue \{#formdatavalue\}

#### Get Signature

```ts
get formDataValue(): EntityFormData;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:340](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L340)

##### Returns

[`EntityFormData`](/api/rxio-model-angular/interfaces/EntityFormData.md)

---

### formFieldsValue \{#formfieldsvalue\}

#### Get Signature

```ts
get formFieldsValue(): FormFieldConfig[];
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:326](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L326)

##### Returns

[`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md)[]

---

### formModeValue \{#formmodevalue\}

#### Get Signature

```ts
get formModeValue(): FormMode;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:344](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L344)

##### Returns

[`FormMode`](/api/rxio-model-angular/type-aliases/FormMode.md)

---

### metadataValue \{#metadatavalue\}

#### Get Signature

```ts
get metadataValue():
  | Readonly<EntityMetadataType>
  | undefined;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:321](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L321)

##### Returns

\| `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;
\| `undefined`

---

### modelI18n \{#modeli18n\}

#### Get Signature

```ts
get modelI18n(): ModelI18n;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:365](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L365)

##### Returns

[`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md)

---

### relatedEntityProviderValue \{#relatedentityprovidervalue\}

#### Get Signature

```ts
get relatedEntityProviderValue():
  | RelatedEntityProvider
  | undefined;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:348](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L348)

##### Returns

\| [`RelatedEntityProvider`](/api/rxio-model-angular/interfaces/RelatedEntityProvider.md)
\| `undefined`

---

### t \{#t\}

#### Get Signature

```ts
get t(): (key, params?) => string;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:362](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L362)

##### Returns

(`key`, `params?`) => `string`

## Methods

### buildFixedFormData() \{#buildfixedformdata\}

```ts
buildFixedFormData(tab): EntityFormData | undefined;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:519](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L519)

#### Parameters

| Parameter | Type                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `tab`     | [`DetailTableTab`](/api/rxio-model-angular/interfaces/DetailTableTab.md) |

#### Returns

[`EntityFormData`](/api/rxio-model-angular/interfaces/EntityFormData.md) \| `undefined`

---

### buildFixedQuery() \{#buildfixedquery\}

```ts
buildFixedQuery(tab):
  | {
  combinator: "and";
  rules: unknown[];
}
  | undefined;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:504](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L504)

#### Parameters

| Parameter | Type                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `tab`     | [`DetailTableTab`](/api/rxio-model-angular/interfaces/DetailTableTab.md) |

#### Returns

\| \{
`combinator`: `"and"`;
`rules`: `unknown`[];
\}
\| `undefined`

---

### onCancel() \{#oncancel\}

```ts
onCancel(): void;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:500](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L500)

#### Returns

`void`

---

### onFieldChanged() \{#onfieldchanged\}

```ts
onFieldChanged(event): void;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:450](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L450)

#### Parameters

| Parameter | Type                                                                                 |
| --------- | ------------------------------------------------------------------------------------ |
| `event`   | [`FormFieldChangeEvent`](/api/rxio-model-angular/interfaces/FormFieldChangeEvent.md) |

#### Returns

`void`

---

### onFormCancelled() \{#onformcancelled\}

```ts
onFormCancelled(): void;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:443](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L443)

#### Returns

`void`

---

### onFormDataChanged() \{#onformdatachanged\}

```ts
onFormDataChanged(data): void;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:407](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L407)

#### Parameters

| Parameter | Type                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `data`    | [`EntityFormData`](/api/rxio-model-angular/interfaces/EntityFormData.md) |

#### Returns

`void`

---

### onFormSubmitted() \{#onformsubmitted\}

```ts
onFormSubmitted(data): void;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:411](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L411)

#### Parameters

| Parameter | Type                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `data`    | [`EntityFormData`](/api/rxio-model-angular/interfaces/EntityFormData.md) |

#### Returns

`void`

---

### onSave() \{#onsave\}

```ts
onSave(): void;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:466](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L466)

外部保存按钮（create 模式）

#### Returns

`void`

---

### onValidationErrors() \{#onvalidationerrors\}

```ts
onValidationErrors(result): void;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:459](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L459)

#### Parameters

| Parameter | Type                                                                                 |
| --------- | ------------------------------------------------------------------------------------ |
| `result`  | [`FormValidationResult`](/api/rxio-model-angular/interfaces/FormValidationResult.md) |

#### Returns

`void`

---

### selectTab() \{#selecttab\}

```ts
selectTab(key): void;
```

Defined in: [rxio-model-angular/src/entity-detail/entity-detail.ts:390](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/entity-detail/entity-detail.ts#L390)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

#### Returns

`void`
