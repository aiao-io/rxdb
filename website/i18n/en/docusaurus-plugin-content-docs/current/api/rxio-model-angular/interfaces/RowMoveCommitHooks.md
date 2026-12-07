# RowMoveCommitHooks

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:68](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L68)

行拖放落库时与界面交互的钩子

## Properties

### enabled \{#enabled\}

```ts
readonly enabled: boolean;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:70](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L70)

放下这一刻列表是否允许拖拽排序（[canReorderEntityList](/api/rxio-model-angular/functions/canReorderEntityList.md) 的结论）

## Methods

### reorder() \{#reorder\}

```ts
reorder(move): Promise<unknown>;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:72](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L72)

落库重排，通常是 `repository.reorder(move.id, { prevId, nextId })`

#### Parameters

| Parameter | Type                                                                 |
| --------- | -------------------------------------------------------------------- |
| `move`    | [`RowMoveEvent`](/api/rxio-model-angular/interfaces/RowMoveEvent.md) |

#### Returns

`Promise`&lt;`unknown`&gt;

---

### restore() \{#restore\}

```ts
restore(): void;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:74](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L74)

把表格行恢复成最近一次已提交的顺序

#### Returns

`void`

---

### setError() \{#seterror\}

```ts
setError(error): void;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:78](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L78)

显示（或用 `null` 清除）落库错误

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `error`   | `unknown` |

#### Returns

`void`

---

### setPending() \{#setpending\}

```ts
setPending(pending): void;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:76](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L76)

重排进行中状态变化

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `pending` | `boolean` |

#### Returns

`void`
