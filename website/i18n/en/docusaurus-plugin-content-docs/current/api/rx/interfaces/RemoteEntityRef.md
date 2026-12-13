# RemoteEntityRef

Defined in: [packages/rx/src/rx-adapter.ts:95](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-adapter.ts#L95)

远端回执里的实体引用

## Remarks

`entity` 是本地实体名（远端回执给的是表名，由适配器经元数据换算），
拿它可以直接回到本地仓库定位那一行。

## Properties

### entity \{#entity\}

```ts
entity: string;
```

Defined in: [packages/rx/src/rx-adapter.ts:99](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-adapter.ts#L99)

实体名

---

### entityId \{#entityid\}

```ts
entityId: string;
```

Defined in: [packages/rx/src/rx-adapter.ts:101](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-adapter.ts#L101)

实体主键

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [packages/rx/src/rx-adapter.ts:97](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-adapter.ts#L97)

实体命名空间
