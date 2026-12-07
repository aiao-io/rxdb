# QueryDragDropHandler

Defined in: [rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts#L33)

拖拽状态机：记录被拖项、目标项与放置模式，`drop` 时调用移动函数并复位。

## Constructors

### Constructor

```ts
new QueryDragDropHandler(moveItemFn): QueryDragDropHandler;
```

Defined in: [rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts#L42)

#### Parameters

| Parameter    | Type                                                 |
| ------------ | ---------------------------------------------------- |
| `moveItemFn` | (`itemId`, `targetGroupId`, `targetIndex`) => `void` |

#### Returns

`QueryDragDropHandler`

## Properties

### state \{#state\}

```ts
readonly state: Ref<QueryDragDropState>;
```

Defined in: [rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts#L35)

当前拖拽状态（响应式）

## Methods

### drop() \{#drop\}

```ts
drop(
   itemId,
   targetGroupId,
   targetIndex
): void;
```

Defined in: [rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts:63](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts#L63)

放置：调用移动函数（服务层拒绝如循环嵌套时静默忽略）并复位

#### Parameters

| Parameter       | Type     |
| --------------- | -------- |
| `itemId`        | `string` |
| `targetGroupId` | `string` |
| `targetIndex`   | `number` |

#### Returns

`void`

---

### end() \{#end\}

```ts
end(): void;
```

Defined in: [rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts:73](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts#L73)

拖拽结束（未放置）：复位

#### Returns

`void`

---

### leave() \{#leave\}

```ts
leave(): void;
```

Defined in: [rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts:57](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts#L57)

离开目标：清掉目标但保留被拖项

#### Returns

`void`

---

### over() \{#over\}

```ts
over(
   targetItemId,
   dropMode,
   isValid,
   depth
): void;
```

Defined in: [rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts#L50)

拖拽经过目标：记录目标与放置模式；更深层的目标优先

#### Parameters

| Parameter      | Type                                                                 |
| -------------- | -------------------------------------------------------------------- |
| `targetItemId` | `string`                                                             |
| `dropMode`     | [`QueryDropMode`](/api/rxio-model-vue/type-aliases/QueryDropMode.md) |
| `isValid`      | `boolean`                                                            |
| `depth`        | `number`                                                             |

#### Returns

`void`

---

### start() \{#start\}

```ts
start(itemId): void;
```

Defined in: [rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts:45](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-vue/src/query-builder/query-group/query-drag-drop.ts#L45)

开始拖拽：记录被拖项

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `itemId`  | `string` |

#### Returns

`void`
