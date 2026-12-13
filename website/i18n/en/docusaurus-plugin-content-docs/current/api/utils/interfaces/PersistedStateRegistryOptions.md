# PersistedStateRegistryOptions

Defined in: [packages/utils/src/@browser/persisted-state.ts:100](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/@browser/persisted-state.ts#L100)

[PersistedStateRegistry](/api/utils/classes/PersistedStateRegistry.md) 的构造选项。

## Properties

### onError? \{#onerror\}

```ts
onError?: (error) => void;
```

Defined in: [packages/utils/src/@browser/persisted-state.ts:109](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/@browser/persisted-state.ts#L109)

读盘 / 写盘失败时的旁路上报。

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `error`   | `unknown` |

#### Returns

`void`

#### Remarks

用于接到宿主框架的全局错误通道（Angular `ErrorHandler`、Sentry、`console.error` 等）。
与 [PersistedStateEntry.persistError](/api/utils/interfaces/PersistedStateEntry.md#persisterror) 是两条互补路径：前者给运维，后者给 UI。
未提供时失败**静默**吞掉 —— 仍可从 `persistError()` 观察到。
