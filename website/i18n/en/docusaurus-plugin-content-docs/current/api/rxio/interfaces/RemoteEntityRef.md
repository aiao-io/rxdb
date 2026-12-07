# RemoteEntityRef

Defined in: [rxio/src/rxio-adapter.ts:95](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L95)

远端回执里的实体引用

## Remarks

`entity` 是本地实体名（远端回执给的是表名，由适配器经元数据换算），
拿它可以直接回到本地仓库定位那一行。

## Properties

### entity \{#entity\}

```ts
entity: string;
```

Defined in: [rxio/src/rxio-adapter.ts:99](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L99)

实体名

---

### entityId \{#entityid\}

```ts
entityId: string;
```

Defined in: [rxio/src/rxio-adapter.ts:101](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L101)

实体主键

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [rxio/src/rxio-adapter.ts:97](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-adapter.ts#L97)

实体命名空间
