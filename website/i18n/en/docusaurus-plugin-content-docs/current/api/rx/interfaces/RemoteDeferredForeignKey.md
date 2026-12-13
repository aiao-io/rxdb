# RemoteDeferredForeignKey

Defined in: [packages/rx/src/rx-adapter.ts:954](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-adapter.ts#L954)

推送时先写空、同一个请求里再补写的外键属性（US-038）

## Remarks

外键成环的实体（例如双向一对一）排不出写入顺序：同步插件选出环上可空的外键，让远端先把这一列写空、
写完同一请求里的其他行之后再补写，环就在一个请求里落齐。

## Properties

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [packages/rx/src/rx-adapter.ts:958](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-adapter.ts#L958)

实体名

---

### namespace \{#namespace\}

```ts
readonly namespace: string;
```

Defined in: [packages/rx/src/rx-adapter.ts:956](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-adapter.ts#L956)

实体命名空间

---

### property \{#property\}

```ts
readonly property: string;
```

Defined in: [packages/rx/src/rx-adapter.ts:960](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-adapter.ts#L960)

外键属性名（不是列名，适配器按元数据换成列）
