# PaletteState

Defined in: [packages/rx-admin/src/palette/controller.ts:66](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L66)

命令面板状态。

## Properties

### failed \{#failed\}

```ts
readonly failed: readonly string[];
```

Defined in: [packages/rx-admin/src/palette/controller.ts:74](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L74)

搜索失败的异步源标识。

---

### groups \{#groups\}

```ts
readonly groups: PaletteGroup[];
```

Defined in: [packages/rx-admin/src/palette/controller.ts:76](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L76)

分组结果。

---

### loading \{#loading\}

```ts
readonly loading: boolean;
```

Defined in: [packages/rx-admin/src/palette/controller.ts:72](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L72)

有异步源正在搜索。

---

### mode \{#mode\}

```ts
readonly mode: "recent" | "results";
```

Defined in: [packages/rx-admin/src/palette/controller.ts:82](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L82)

`recent`：空查询时的最近使用 / 建议；`results`：查询结果。

---

### open \{#open\}

```ts
readonly open: boolean;
```

Defined in: [packages/rx-admin/src/palette/controller.ts:68](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L68)

是否打开。

---

### query \{#query\}

```ts
readonly query: string;
```

Defined in: [packages/rx-admin/src/palette/controller.ts:70](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L70)

查询文本。

---

### selectedIndex \{#selectedindex\}

```ts
readonly selectedIndex: number;
```

Defined in: [packages/rx-admin/src/palette/controller.ts:80](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L80)

选中项下标。

---

### total \{#total\}

```ts
readonly total: number;
```

Defined in: [packages/rx-admin/src/palette/controller.ts:78](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/controller.ts#L78)

结果总数。
