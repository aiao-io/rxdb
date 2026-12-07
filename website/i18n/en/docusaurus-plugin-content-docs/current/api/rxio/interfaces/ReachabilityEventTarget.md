# ReachabilityEventTarget

Defined in: [rxio/src/network/reachability.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/network/reachability.ts#L33)

监听 `online` / `offline` 的事件源形状

## Remarks

只声明用得到的两个方法，而不是收整个 `Window`：Node / Electron 主进程 / worker 里
没有 `window`，收窄到这两个方法才能在测试里直接传一个假实现。

## Methods

### addEventListener() \{#addeventlistener\}

```ts
addEventListener(type, listener): void;
```

Defined in: [rxio/src/network/reachability.ts:34](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/network/reachability.ts#L34)

#### Parameters

| Parameter  | Type                      |
| ---------- | ------------------------- |
| `type`     | `"online"` \| `"offline"` |
| `listener` | () => `void`              |

#### Returns

`void`

---

### removeEventListener() \{#removeeventlistener\}

```ts
removeEventListener(type, listener): void;
```

Defined in: [rxio/src/network/reachability.ts:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/network/reachability.ts#L35)

#### Parameters

| Parameter  | Type                      |
| ---------- | ------------------------- |
| `type`     | `"online"` \| `"offline"` |
| `listener` | () => `void`              |

#### Returns

`void`
