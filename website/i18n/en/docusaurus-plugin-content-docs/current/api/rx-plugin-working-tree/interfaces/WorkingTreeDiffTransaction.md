# WorkingTreeDiffTransaction

Defined in: [packages/rx-plugin-working-tree/src/working-tree/diff.ts:110](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/diff.ts#L110)

事务粒度下的一组单元。

## Remarks

`transactionId` 为 `null` 的单元**各自成组**，不并进同一个「无事务」桶：并成一桶等于
宣称两次互不相干的 `save()` 属于同一个原子操作，而用户在界面上看到的是「撤销这一组」。

## Properties

### entries \{#entries\}

```ts
readonly entries: readonly WorkingTreeDiffEntry[];
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/diff.ts:115](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/diff.ts#L115)

组内单元，保持读出的顺序

---

### transactionId \{#transactionid\}

```ts
readonly transactionId: string | null;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/diff.ts:112](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/diff.ts#L112)

这一组的事务 id；`null` 表示这一组只有一次独立的写
