# FullscreenDocument

Defined in: [widgets/fullscreen.ts:4](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/fullscreen.ts#L4)

全屏所需的文档能力，`document` 天然满足。

## Properties

### documentElement \{#documentelement\}

```ts
readonly documentElement: object;
```

Defined in: [widgets/fullscreen.ts:10](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/fullscreen.ts#L10)

根元素。

#### requestFullscreen()

```ts
requestFullscreen(): Promise<void>;
```

##### Returns

`Promise`&lt;`void`&gt;

---

### fullscreenElement \{#fullscreenelement\}

```ts
readonly fullscreenElement: unknown;
```

Defined in: [widgets/fullscreen.ts:6](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/fullscreen.ts#L6)

当前全屏的元素。

---

### fullscreenEnabled \{#fullscreenenabled\}

```ts
readonly fullscreenEnabled: boolean;
```

Defined in: [widgets/fullscreen.ts:8](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/fullscreen.ts#L8)

环境是否允许进入全屏（iframe 缺 `allow="fullscreen"` 权限时为 false）。

## Methods

### addEventListener() \{#addeventlistener\}

```ts
addEventListener(type, listener): void;
```

Defined in: [widgets/fullscreen.ts:14](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/fullscreen.ts#L14)

监听全屏变化。

#### Parameters

| Parameter  | Type                 |
| ---------- | -------------------- |
| `type`     | `"fullscreenchange"` |
| `listener` | () => `void`         |

#### Returns

`void`

---

### exitFullscreen() \{#exitfullscreen\}

```ts
exitFullscreen(): Promise<void>;
```

Defined in: [widgets/fullscreen.ts:12](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/fullscreen.ts#L12)

退出全屏。

#### Returns

`Promise`&lt;`void`&gt;

---

### removeEventListener() \{#removeeventlistener\}

```ts
removeEventListener(type, listener): void;
```

Defined in: [widgets/fullscreen.ts:16](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/fullscreen.ts#L16)

移除监听。

#### Parameters

| Parameter  | Type                 |
| ---------- | -------------------- |
| `type`     | `"fullscreenchange"` |
| `listener` | () => `void`         |

#### Returns

`void`
