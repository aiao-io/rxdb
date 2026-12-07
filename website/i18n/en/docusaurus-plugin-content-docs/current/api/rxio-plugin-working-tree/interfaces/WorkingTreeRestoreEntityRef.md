# WorkingTreeRestoreEntityRef

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:70](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L70)

一行的三段身份：命名空间、实体名、实体主键。

## Remarks

具名而不是就地写个匿名对象：它是 [WorkingTreeRestoreTarget.entities](/api/rxio-plugin-working-tree/interfaces/WorkingTreeRestoreTarget.md#entities) 的元素类型，
而调用方要构造这个数组就得能叫出它的名字——只能靠 `WorkingTreeRestoreTarget['entities']`
索引出来的类型，在 IDE 里既没有文档也没法单独 import。

## Properties

### entity \{#entity\}

```ts
readonly entity: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:75](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L75)

目标实体名

---

### entityId \{#entityid\}

```ts
readonly entityId: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:78](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L78)

目标行的主键值

---

### namespace \{#namespace\}

```ts
readonly namespace: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:72](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L72)

目标实体所在的命名空间
