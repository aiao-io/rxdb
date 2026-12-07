---
sidebar_label: 'RxDBSource⟨T⟩'
---

# RxDBSource`<T>`

```ts
type RxDBSource<T> = T | Promise<T> | (() => T | Promise<T>);
```

Defined in: [rxio-angular/src/rxio.provider.ts:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-angular/src/rxio.provider.ts#L24)

`provideRxDB` 接受的数据库形态：实例、Promise，或返回二者之一的工厂。

## Type Parameters

| Type Parameter                                                                  | Default type                        | Description                                        |
| ------------------------------------------------------------------------------- | ----------------------------------- | -------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`RxDB`](/api/rxio/classes/RxDB.md) | [`RxDB`](/api/rxio/classes/RxDB.md) | 数据库类型，默认 [RxDB](/api/rxio/classes/RxDB.md) |

## Remarks

三个框架包（Angular / React / Vue）的 provider 收的是**同一个**联合类型，
名字也相同 —— 这是三框架对称铁律的落点之一：同一段「怎么把库交给框架」的说明
在三端逐字成立，用户换框架时不需要重学。

允许 Promise 是为了「候选走动态 `import()`」这类场景（US-207 E11）：
桌面分支不应被静态 import 打进 web bundle，而 `await import()` 只能给出 Promise。
