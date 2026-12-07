# ReplayerOptions

Defined in: [rxio-plugin-replay/src/replayer/mount-replayer.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/replayer/mount-replayer.ts#L11)

回放器的输入（`git show 2e820521:specs/005-us-909-session-replay/contracts/replayer-component.md` §1）。

## Properties

### initialTime? \{#initialtime\}

```ts
readonly initialTime?: number;
```

Defined in: [rxio-plugin-replay/src/replayer/mount-replayer.ts:17](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/replayer/mount-replayer.ts#L17)

就绪后落在的时刻：相对会话起点的 ms，默认 0。

---

### onCommitRestore? \{#oncommitrestore\}

```ts
readonly onCommitRestore?: (event) => void;
```

Defined in: [rxio-plugin-replay/src/replayer/mount-replayer.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/replayer/mount-replayer.ts#L21)

点 commit 标记恢复之后的结果。

#### Parameters

| Parameter | Type                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------ |
| `event`   | [`ReplayerCommitRestoreEvent`](/api/rxio-plugin-replay/interfaces/ReplayerCommitRestoreEvent.md) |

#### Returns

`void`

---

### onTimeChange? \{#ontimechange\}

```ts
readonly onTimeChange?: (timeMs) => void;
```

Defined in: [rxio-plugin-replay/src/replayer/mount-replayer.ts:19](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/replayer/mount-replayer.ts#L19)

时刻变化（跳转、播放中逐帧、播完）。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `timeMs`  | `number` |

#### Returns

`void`

---

### replay \{#replay\}

```ts
readonly replay: ReplayManager;
```

Defined in: [rxio-plugin-replay/src/replayer/mount-replayer.ts:13](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/replayer/mount-replayer.ts#L13)

读事件、读标记、恢复到 commit 的来源，通常是 `rxdb.replay`。

---

### sessionId \{#sessionid\}

```ts
readonly sessionId: string;
```

Defined in: [rxio-plugin-replay/src/replayer/mount-replayer.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/replayer/mount-replayer.ts#L15)

要回放的会话。
