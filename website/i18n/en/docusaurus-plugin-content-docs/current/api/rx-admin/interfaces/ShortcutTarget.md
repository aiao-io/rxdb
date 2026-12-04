# ShortcutTarget

Defined in: [shortcuts/registry.ts:32](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/shortcuts/registry.ts#L32)

可挂载键盘监听的目标，`window` / `document` 天然满足。

## Methods

### addEventListener() \{#addeventlistener\}

```ts
addEventListener(
   type,
   listener,
   capture
): void;
```

Defined in: [shortcuts/registry.ts:34](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/shortcuts/registry.ts#L34)

注册监听。

#### Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `type`     | `"keydown"`         |
| `listener` | (`event`) => `void` |
| `capture`  | `boolean`           |

#### Returns

`void`

---

### removeEventListener() \{#removeeventlistener\}

```ts
removeEventListener(
   type,
   listener,
   capture
): void;
```

Defined in: [shortcuts/registry.ts:36](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/shortcuts/registry.ts#L36)

移除监听。

#### Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `type`     | `"keydown"`         |
| `listener` | (`event`) => `void` |
| `capture`  | `boolean`           |

#### Returns

`void`
