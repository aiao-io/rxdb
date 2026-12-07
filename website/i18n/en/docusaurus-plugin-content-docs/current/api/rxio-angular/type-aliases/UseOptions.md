---
sidebar_label: 'UseOptions⟨T⟩'
---

# UseOptions`<T>`

```ts
type UseOptions<T> = T | (() => T);
```

Defined in: [rxio-angular/src/hooks.ts:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-angular/src/hooks.ts#L19)

查询选项：可以是静态值，也可以是每次求值时调用的工厂函数。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Remarks

与 React 侧的 `UseOptions`（`@aiao/rxio-react` 的 `query-options.ts`）保持同名同形 ——
三框架 API 对称要求同功能同 API，这里此前漏了 `export`，消费者无法为自己的封装标注类型（RAN-015）。
