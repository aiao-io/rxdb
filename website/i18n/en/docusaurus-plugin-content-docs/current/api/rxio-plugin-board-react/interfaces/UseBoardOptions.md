# UseBoardOptions

Defined in: [rxio-plugin-board-react/src/use-board.ts:67](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-react/src/use-board.ts#L67)

[useBoard](/api/rxio-plugin-board-react/functions/useBoard.md) 的可选参数。

## Properties

### search? \{#search\}

```ts
readonly search?: object;
```

Defined in: [rxio-plugin-board-react/src/use-board.ts:71](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-react/src/use-board.ts#L71)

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

Defined in: [rxio-plugin-board-react/src/use-board.ts:73](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-react/src/use-board.ts#L73)

搜索不可用时由宿主说明原因。

---

### storage? \{#storage\}

```ts
readonly storage?: UseBoardStorage;
```

Defined in: [rxio-plugin-board-react/src/use-board.ts:69](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-react/src/use-board.ts#L69)

本地记录存储（默认 localStorage；测试注入内存表）。
