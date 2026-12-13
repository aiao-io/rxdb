# TabsResult

Defined in: [packages/rx-admin/src/tabs/tabs-ops.ts:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/tabs/tabs-ops.ts#L24)

页签操作的结果：新状态，以及关闭当前页签后应跳转到的地址。

## Properties

### next? \{#next\}

```ts
readonly next?: string | null;
```

Defined in: [packages/rx-admin/src/tabs/tabs-ops.ts:28](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/tabs/tabs-ops.ts#L28)

活动页签被关闭时的下一个地址；`null` 表示无页签可去，由调用方决定（通常回首页）。

---

### state \{#state\}

```ts
readonly state: TabsState;
```

Defined in: [packages/rx-admin/src/tabs/tabs-ops.ts:26](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/tabs/tabs-ops.ts#L26)

新状态。
