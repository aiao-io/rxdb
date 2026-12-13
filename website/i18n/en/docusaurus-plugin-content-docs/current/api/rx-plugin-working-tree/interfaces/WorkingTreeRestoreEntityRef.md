# WorkingTreeRestoreEntityRef

Defined in: [packages/rx-plugin-working-tree/src/working-tree/restore-precheck.ts:75](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/restore-precheck.ts#L75)

一行的三段身份：命名空间、实体名、实体主键。

## Remarks

具名而不是就地写个匿名对象：它是 [WorkingTreeRestoreTarget.entities](/api/rx-plugin-working-tree/interfaces/WorkingTreeRestoreTarget.md#entities) 的元素类型，
而调用方要构造这个数组就得能叫出它的名字——只能靠 `WorkingTreeRestoreTarget['entities']`
索引出来的类型，在 IDE 里既没有文档也没法单独 import。

## Properties

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/restore-precheck.ts:80](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/restore-precheck.ts#L80)

目标实体名

---

### entityId \{#entityid\}

```ts
readonly entityId: string;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/restore-precheck.ts:83](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/restore-precheck.ts#L83)

目标行的主键值

---

### namespace \{#namespace\}

```ts
readonly namespace: string;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/restore-precheck.ts:77](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/restore-precheck.ts#L77)

目标实体所在的命名空间
