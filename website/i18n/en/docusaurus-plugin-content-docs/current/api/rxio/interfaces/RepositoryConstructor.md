---
sidebar_label: 'RepositoryConstructor⟨RT⟩'
---

# RepositoryConstructor`<RT>`

Defined in: [rxio/src/rxio-adapter.ts:122](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L122)

门面仓储的构造器类型（由 `RxDB.repository()` 登记）

## Remarks

两条构造签名不是重载而是**放宽手段**：第一条 `new (...args: never[])` 让带额外泛型形参的
仓储子类也能赋值进来（那些子类的构造参数与第二条并不精确相同），第二条声明真正的调用形态。
参数是 `never[]` 而不是 `any[]`，因此它只放宽赋值、不放宽调用——没人能真的按第一条构造。

与 [AdapterRepositoryConstructor](/api/rxio/type-aliases/AdapterRepositoryConstructor.md) 的区别在于**第一个参数**：门面仓储拿 [RxDB](/api/rxio/classes/RxDB.md)，
适配器仓储拿适配器实例。两条轴各自注册，不要混用。

## Type Parameters

| Type Parameter                                                                                                   | Default type                                                       |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| <a id="type-parameter-rt"></a> `RT` _extends_ [`RepositoryInstance`](/api/rxio/interfaces/RepositoryInstance.md) | [`RepositoryInstance`](/api/rxio/interfaces/RepositoryInstance.md) |

## Constructors

### Constructor

```ts
new RepositoryConstructor(...args): RT;
```

Defined in: [rxio/src/rxio-adapter.ts:123](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L123)

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| ...`args` | `never`[] |

#### Returns

`RT`

### Constructor

```ts
new RepositoryConstructor(rxdb, EntityType): RT;
```

Defined in: [rxio/src/rxio-adapter.ts:124](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L124)

#### Parameters

| Parameter    | Type                                |
| ------------ | ----------------------------------- |
| `rxdb`       | [`RxDB`](/api/rxio/classes/RxDB.md) |
| `EntityType` | `RT`\[`"EntityType"`\]              |

#### Returns

`RT`
