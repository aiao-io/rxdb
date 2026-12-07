# EntityDetailController

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:24](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/headless.d.ts#L24)

详情页的 Tab、草稿、保存与取消状态。

## Constructors

### Constructor

```ts
new EntityDetailController(options): EntityDetailController;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/headless.d.ts#L30)

#### Parameters

| Parameter | Type                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------------ |
| `options` | [`EntityDetailControllerOptions`](/api/rxio-model-angular/interfaces/EntityDetailControllerOptions.md) |

#### Returns

`EntityDetailController`

## Properties

### form \{#form\}

```ts
readonly form: EntityFormController;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/headless.d.ts#L27)

同一详情实例使用的共享表单控制器。

## Accessors

### snapshot \{#snapshot\}

#### Get Signature

```ts
get snapshot(): EntityDetailSnapshot;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:29](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/headless.d.ts#L29)

读取详情页当前状态。

##### Returns

[`EntityDetailSnapshot`](/api/rxio-model-angular/interfaces/EntityDetailSnapshot.md)

## Methods

### cancel() \{#cancel\}

```ts
cancel(): void;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:40](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/headless.d.ts#L40)

恢复最近宿主输入，并使正在保存的旧会话失效。

#### Returns

`void`

---

### close() \{#close\}

```ts
close(): void;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:46](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/headless.d.ts#L46)

关闭当前详情会话，使迟到保存不能关闭后续会话。

#### Returns

`void`

---

### dispose() \{#dispose\}

```ts
dispose(): void;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/headless.d.ts#L50)

释放表单订阅和资源，阻止迟到任务更新。

#### Returns

`void`

---

### open() \{#open\}

```ts
open(): void;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:48](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/headless.d.ts#L48)

打开一个新的详情会话。

#### Returns

`void`

---

### save() \{#save\}

```ts
save(onSave?): Promise<EntityFormSubmitResult>;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/headless.d.ts#L42)

持久化当前草稿；重入、过期会话和销毁后的迟到结果均不会回写界面。

#### Parameters

| Parameter | Type                                            |
| --------- | ----------------------------------------------- |
| `onSave?` | (`result`) => `void` \| `Promise`&lt;`void`&gt; |

#### Returns

`Promise`&lt;[`EntityFormSubmitResult`](/api/rxio-model-angular/type-aliases/EntityFormSubmitResult.md)&gt;

---

### selectTab() \{#selecttab\}

```ts
selectTab(key): void;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:34](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/headless.d.ts#L34)

激活已声明的 Tab，未知 key 会抛错。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

#### Returns

`void`

---

### setField() \{#setfield\}

```ts
setField(field, value):
  | {
  event: FormFieldChangeEvent;
  ok: true;
}
  | {
  ok: false;
  result: FormValidationResult;
};
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/headless.d.ts#L36)

沿用表单的严格解析和只读约束修改字段。

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `field`   | `string`  |
| `value`   | `unknown` |

#### Returns

\| \{
`event`: [`FormFieldChangeEvent`](/api/rxio-model-angular/interfaces/FormFieldChangeEvent.md);
`ok`: `true`;
\}
\| \{
`ok`: `false`;
`result`: [`FormValidationResult`](/api/rxio-model-angular/interfaces/FormValidationResult.md);
\}

---

### subscribe() \{#subscribe\}

```ts
subscribe(listener): () => void;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:32](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/headless.d.ts#L32)

订阅详情状态事件，返回取消订阅函数。

#### Parameters

| Parameter  | Type             |
| ---------- | ---------------- |
| `listener` | `DetailListener` |

#### Returns

() => `void`

---

### validate() \{#validate\}

```ts
validate(): FormValidationResult;
```

Defined in: [rxio-model/dist/entity-detail/headless.d.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/headless.d.ts#L38)

校验当前草稿并同步字段错误。

#### Returns

[`FormValidationResult`](/api/rxio-model-angular/interfaces/FormValidationResult.md)
