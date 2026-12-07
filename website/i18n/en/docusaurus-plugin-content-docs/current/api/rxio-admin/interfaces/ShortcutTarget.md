# ShortcutTarget

Defined in: [shortcuts/registry.ts:32](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/shortcuts/registry.ts#L32)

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

Defined in: [shortcuts/registry.ts:34](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/shortcuts/registry.ts#L34)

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

Defined in: [shortcuts/registry.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/shortcuts/registry.ts#L36)

移除监听。

#### Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `type`     | `"keydown"`         |
| `listener` | (`event`) => `void` |
| `capture`  | `boolean`           |

#### Returns

`void`
