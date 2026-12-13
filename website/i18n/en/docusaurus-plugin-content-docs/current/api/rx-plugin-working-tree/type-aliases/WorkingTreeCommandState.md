---
sidebar_label: 'WorkingTreeCommandState⟨T⟩'
---

# WorkingTreeCommandState`<T>`

```ts
type WorkingTreeCommandState<T> =
  WorkingTreeIdleState | WorkingTreeLoadingState | WorkingTreeSuccessState<T> | WorkingTreeErrorState;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/async-state.ts:102](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/async-state.ts#L102)

命令的可观测状态：**没有 empty**（§4）。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Remarks

`enable()` / `commit()` / `discard()` / `restore()` 与 `isEnabled()` 用它。`isEnabled()`
是一次读，却不用查询状态：`boolean` 没有「空」这一形态，给它一个 empty 只能是伪造。
`restore()` 同理走命令：`restoredCount: 0` 是一次什么都没写的 **no-op 结果**（FR-042），
与 `discard()` 的 `discardedCount: 0` 同形，不是「这里没有内容」。
