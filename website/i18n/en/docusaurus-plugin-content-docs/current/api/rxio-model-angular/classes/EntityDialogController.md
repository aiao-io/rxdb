---
sidebar_label: 'EntityDialogController⟨TResult, TData⟩'
---

# EntityDialogController`<TResult, TData>`

Defined in: [rxio-model/dist/entity-dialog/headless.d.ts:16](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-dialog/headless.d.ts#L16)

连接消费方弹窗外壳的打开、关闭与结果状态。

## Type Parameters

| Type Parameter                                | Default type |
| --------------------------------------------- | ------------ |
| <a id="type-parameter-tresult"></a> `TResult` | `unknown`    |
| <a id="type-parameter-tdata"></a> `TData`     | `unknown`    |

## Constructors

### Constructor

```ts
new EntityDialogController<TResult, TData>(options?): EntityDialogController<TResult, TData>;
```

Defined in: [rxio-model/dist/entity-dialog/headless.d.ts:20](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-dialog/headless.d.ts#L20)

#### Parameters

| Parameter  | Type                                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------- |
| `options?` | [`EntityDialogControllerOptions`](/api/rxio-model-angular/interfaces/EntityDialogControllerOptions.md)&lt;`TData`&gt; |

#### Returns

`EntityDialogController`&lt;`TResult`, `TData`&gt;

## Accessors

### snapshot \{#snapshot\}

#### Get Signature

```ts
get snapshot(): EntityDialogSnapshot<TResult, TData>;
```

Defined in: [rxio-model/dist/entity-dialog/headless.d.ts:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-dialog/headless.d.ts#L19)

读取当前弹窗生命周期状态。

##### Returns

[`EntityDialogSnapshot`](/api/rxio-model-angular/interfaces/EntityDialogSnapshot.md)&lt;`TResult`, `TData`&gt;

## Methods

### close() \{#close\}

```ts
close(result?): void;
```

Defined in: [rxio-model/dist/entity-dialog/headless.d.ts:26](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-dialog/headless.d.ts#L26)

关闭弹窗，可附带关闭结果。

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `result?` | `TResult` |

#### Returns

`void`

---

### dispose() \{#dispose\}

```ts
dispose(): void;
```

Defined in: [rxio-model/dist/entity-dialog/headless.d.ts:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-dialog/headless.d.ts#L35)

清理全部监听并拒绝后续生命周期动作。

#### Returns

`void`

---

### open() \{#open\}

```ts
open(data?): void;
```

Defined in: [rxio-model/dist/entity-dialog/headless.d.ts:24](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-dialog/headless.d.ts#L24)

打开弹窗并清除上一次结果。

#### Parameters

| Parameter | Type    |
| --------- | ------- |
| `data?`   | `TData` |

#### Returns

`void`

---

### resolve() \{#resolve\}

```ts
resolve(result): void;
```

Defined in: [rxio-model/dist/entity-dialog/headless.d.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-dialog/headless.d.ts#L28)

提交结果并关闭弹窗。

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `result`  | `TResult` |

#### Returns

`void`

---

### setData() \{#setdata\}

```ts
setData(data): void;
```

Defined in: [rxio-model/dist/entity-dialog/headless.d.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-dialog/headless.d.ts#L33)

替换消费方弹窗使用的数据；与最近一次数据结构相同时不做任何事。

#### Parameters

| Parameter | Type                   |
| --------- | ---------------------- |
| `data`    | `TData` \| `undefined` |

#### Returns

`void`

#### Remarks

按 `structuralEqual` 比较（函数按引用），绑定每次渲染重建同样内容的对象不会反复发布、引发重渲染循环。

---

### subscribe() \{#subscribe\}

```ts
subscribe(listener): () => void;
```

Defined in: [rxio-model/dist/entity-dialog/headless.d.ts:22](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-dialog/headless.d.ts#L22)

订阅打开、关闭、数据和结果事件。

#### Parameters

| Parameter  | Type                                       |
| ---------- | ------------------------------------------ |
| `listener` | `DialogListener`&lt;`TResult`, `TData`&gt; |

#### Returns

() => `void`
