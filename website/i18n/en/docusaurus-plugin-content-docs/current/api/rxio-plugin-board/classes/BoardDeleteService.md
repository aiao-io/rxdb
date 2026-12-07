# BoardDeleteService

Defined in: [rxio-plugin-board/src/delete-service.ts:58](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/delete-service.ts#L58)

删除服务：事务外出清单、确认后事务内复核集合再按子先父后删除（见文件头）。

## Constructors

### Constructor

```ts
new BoardDeleteService(rxdb, ctx): BoardDeleteService;
```

Defined in: [rxio-plugin-board/src/delete-service.ts:59](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/delete-service.ts#L59)

#### Parameters

| Parameter | Type                                                                              |
| --------- | --------------------------------------------------------------------------------- |
| `rxdb`    | [`RxDB`](/api/rxio/classes/RxDB.md)                                               |
| `ctx`     | () => [`BoardHostContext`](/api/rxio-plugin-board/interfaces/BoardHostContext.md) |

#### Returns

`BoardDeleteService`

## Methods

### executeDelete() \{#executedelete\}

```ts
executeDelete(plan): Promise<void>;
```

Defined in: [rxio-plugin-board/src/delete-service.ts:166](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/delete-service.ts#L166)

事务内复核并执行删除；集合与清单不一致时零写退出（`confirm_stale`）。

#### Parameters

| Parameter | Type                                                              |
| --------- | ----------------------------------------------------------------- |
| `plan`    | [`DeletePlan`](/api/rxio-plugin-board/type-aliases/DeletePlan.md) |

#### Returns

`Promise`&lt;`void`&gt;

---

### planBoardDelete() \{#planboarddelete\}

```ts
planBoardDelete(boardId): Promise<BoardDeletePlan>;
```

Defined in: [rxio-plugin-board/src/delete-service.ts:121](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/delete-service.ts#L121)

板删除清单（事务外读取）。

#### Parameters

| Parameter | Type                                                      |
| --------- | --------------------------------------------------------- |
| `boardId` | `` `${string}-${string}-${string}-${string}-${string}` `` |

#### Returns

`Promise`&lt;[`BoardDeletePlan`](/api/rxio-plugin-board/interfaces/BoardDeletePlan.md)&gt;

---

### planColumnDelete() \{#plancolumndelete\}

```ts
planColumnDelete(columnId): Promise<ColumnDeletePlan>;
```

Defined in: [rxio-plugin-board/src/delete-service.ts:90](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/delete-service.ts#L90)

列删除清单（事务外读取）。

#### Parameters

| Parameter  | Type                                                      |
| ---------- | --------------------------------------------------------- |
| `columnId` | `` `${string}-${string}-${string}-${string}-${string}` `` |

#### Returns

`Promise`&lt;[`ColumnDeletePlan`](/api/rxio-plugin-board/interfaces/ColumnDeletePlan.md)&gt;

---

### planTaskDelete() \{#plantaskdelete\}

```ts
planTaskDelete(taskId): Promise<TaskDeletePlan>;
```

Defined in: [rxio-plugin-board/src/delete-service.ts:65](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/delete-service.ts#L65)

任务删除清单（事务外读取，不持有事务）。

#### Parameters

| Parameter | Type                                                      |
| --------- | --------------------------------------------------------- |
| `taskId`  | `` `${string}-${string}-${string}-${string}-${string}` `` |

#### Returns

`Promise`&lt;[`TaskDeletePlan`](/api/rxio-plugin-board/interfaces/TaskDeletePlan.md)&gt;
