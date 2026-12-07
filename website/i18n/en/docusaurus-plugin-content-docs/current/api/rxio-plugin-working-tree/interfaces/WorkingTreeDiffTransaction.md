# WorkingTreeDiffTransaction

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:106](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L106)

事务粒度下的一组单元。

## Remarks

`transactionId` 为 `null` 的单元**各自成组**，不并进同一个「无事务」桶：并成一桶等于
宣称两次互不相干的 `save()` 属于同一个原子操作，而用户在界面上看到的是「撤销这一组」。

## Properties

### entries \{#entries\}

```ts
readonly entries: readonly WorkingTreeDiffEntry[];
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:111](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L111)

组内单元，保持读出的顺序

---

### transactionId \{#transactionid\}

```ts
readonly transactionId: string | null;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:108](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L108)

这一组的事务 id；`null` 表示这一组只有一次独立的写
