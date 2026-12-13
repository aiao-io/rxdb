# UseBoardOptions

Defined in: [packages/rx-plugin-board-react/src/use-board.ts:67](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board-react/src/use-board.ts#L67)

[useBoard](/api/rx-plugin-board-react/functions/useBoard.md) 的可选参数。

## Properties

### search? \{#search\}

```ts
readonly search?: object;
```

Defined in: [packages/rx-plugin-board-react/src/use-board.ts:71](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board-react/src/use-board.ts#L71)

板内搜索（US-539 阶段 B）：注入上游全文源（搜索插件实例）。不传则无搜索能力。

#### upstream

```ts
readonly upstream: BoardSearchUpstream;
```

---

### searchUnavailableReason? \{#searchunavailablereason\}

```ts
readonly searchUnavailableReason?: BoardSearchUnavailableReason;
```

Defined in: [packages/rx-plugin-board-react/src/use-board.ts:73](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board-react/src/use-board.ts#L73)

搜索不可用时由宿主说明原因。

---

### storage? \{#storage\}

```ts
readonly storage?: UseBoardStorage;
```

Defined in: [packages/rx-plugin-board-react/src/use-board.ts:69](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board-react/src/use-board.ts#L69)

本地记录存储（默认 localStorage；测试注入内存表）。
