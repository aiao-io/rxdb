# QueryDragDropHandler

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L51)

拖拽状态管理器（Angular 侧同款类；signal → 订阅模型，React 侧经 useSyncExternalStore 消费）。

## Remarks

Angular 的构造函数直接收 `moveItemFn`；React 侧服务实例在 effect 期就绪，
拖拽管理器又必须在首次渲染创建（React Compiler 规则禁止在渲染期创建读取 ref 的闭包），
因此 `moveItemFn` 改为可选构造参数 + `setMoveItemFn` 后期绑定 —— 行为等价。

## Constructors

### Constructor

```ts
new QueryDragDropHandler(moveItemFn?): QueryDragDropHandler;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:56](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L56)

#### Parameters

| Parameter     | Type                                                 |
| ------------- | ---------------------------------------------------- |
| `moveItemFn?` | (`itemId`, `targetGroupId`, `targetIndex`) => `void` |

#### Returns

`QueryDragDropHandler`

## Methods

### drop() \{#drop\}

```ts
drop(
   itemId,
   targetGroupId,
   targetIndex
): void;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:96](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L96)

放置：调用 moveItemFn 并复位；moveItemFn 抛错（如循环嵌套被服务层拒绝）时静默复位。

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

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:106](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L106)

结束拖拽（复位状态）。

#### Returns

`void`

---

### getState() \{#getstate\}

```ts
getState(): QueryDragDropState;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:66](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L66)

当前状态快照。

#### Returns

[`QueryDragDropState`](/api/rxio-model-react/interfaces/QueryDragDropState.md)

---

### leave() \{#leave\}

```ts
leave(): void;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:91](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L91)

清掉目标但保留被拖项。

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

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:84](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L84)

记录目标与放置模式（更深层的 over 优先：浅层事件不覆盖深层目标）。

#### Parameters

| Parameter      | Type                                                                   |
| -------------- | ---------------------------------------------------------------------- |
| `targetItemId` | `string`                                                               |
| `dropMode`     | [`QueryDropMode`](/api/rxio-model-react/type-aliases/QueryDropMode.md) |
| `isValid`      | `boolean`                                                              |
| `depth`        | `number`                                                               |

#### Returns

`void`

---

### reset() \{#reset\}

```ts
reset(): void;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:110](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L110)

#### Returns

`void`

---

### setMoveItemFn() \{#setmoveitemfn\}

```ts
setMoveItemFn(moveItemFn): void;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:61](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L61)

绑定 / 替换 moveItem 实现。

#### Parameters

| Parameter    | Type                                                 |
| ------------ | ---------------------------------------------------- |
| `moveItemFn` | (`itemId`, `targetGroupId`, `targetIndex`) => `void` |

#### Returns

`void`

---

### start() \{#start\}

```ts
start(itemId): void;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:79](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L79)

记录被拖项。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `itemId`  | `string` |

#### Returns

`void`

---

### subscribe() \{#subscribe\}

```ts
subscribe(listener): () => void;
```

Defined in: [rxio-model-react/src/query-builder/query-group/query-group.tsx:71](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/query-group/query-group.tsx#L71)

订阅状态变更（useSyncExternalStore 的 subscribe）。

#### Parameters

| Parameter  | Type         |
| ---------- | ------------ |
| `listener` | () => `void` |

#### Returns

() => `void`
