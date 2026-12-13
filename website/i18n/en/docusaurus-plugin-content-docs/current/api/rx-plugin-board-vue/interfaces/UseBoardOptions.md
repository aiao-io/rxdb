# UseBoardOptions

Defined in: [packages/rx-plugin-board-vue/src/use-board.ts:64](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board-vue/src/use-board.ts#L64)

[useBoard](/api/rx-plugin-board-vue/functions/useBoard.md) 的可选参数。

## Properties

### search? \{#search\}

```ts
readonly search?: object;
```

Defined in: [packages/rx-plugin-board-vue/src/use-board.ts:68](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board-vue/src/use-board.ts#L68)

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

Defined in: [packages/rx-plugin-board-vue/src/use-board.ts:70](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board-vue/src/use-board.ts#L70)

搜索不可用时由宿主说明原因。

---

### storage? \{#storage\}

```ts
readonly storage?: UseBoardStorage;
```

Defined in: [packages/rx-plugin-board-vue/src/use-board.ts:66](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board-vue/src/use-board.ts#L66)

本地记录存储（默认 localStorage；测试注入内存表）。
