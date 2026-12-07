# MediaQueryLike

Defined in: [media.ts:4](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/media.ts#L4)

`MediaQueryList` 的最小契约。

## Properties

### matches \{#matches\}

```ts
readonly matches: boolean;
```

Defined in: [media.ts:6](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/media.ts#L6)

当前是否匹配。

## Methods

### addEventListener() \{#addeventlistener\}

```ts
addEventListener(type, listener): void;
```

Defined in: [media.ts:8](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/media.ts#L8)

监听匹配状态变化。

#### Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `type`     | `"change"`          |
| `listener` | (`event`) => `void` |

#### Returns

`void`

---

### removeEventListener() \{#removeeventlistener\}

```ts
removeEventListener(type, listener): void;
```

Defined in: [media.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/media.ts#L10)

移除监听。

#### Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `type`     | `"change"`          |
| `listener` | (`event`) => `void` |

#### Returns

`void`
