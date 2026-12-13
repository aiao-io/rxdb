# BomViewCommands

Defined in: [packages/rx-plugin-bom/src/view-types.ts:81](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L81)

三框架绑定原样透传的共享命令。

## Extended by

- [`BomViewHandle`](/api/rx-plugin-bom/interfaces/BomViewHandle.md)

## Methods

### calculate() \{#calculate\}

```ts
calculate(): Promise<ExplosionResult>;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:96](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L96)

重读当前完整输入；数量错误、未裁决候选、截断或读取期间输入被替换时明确拒绝。

#### Returns

`Promise`&lt;[`ExplosionResult`](/api/rx-plugin-bom/interfaces/ExplosionResult.md)&gt;

---

### loadOccurrence() \{#loadoccurrence\}

```ts
loadOccurrence(id): Promise<void>;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:92](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L92)

独立读取草稿或 ECN 新发生项的编辑数据；有保存未落定时等它结束再读，后发加载覆盖先发加载。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `id`      | `string` |

#### Returns

`Promise`&lt;`void`&gt;

---

### refresh() \{#refresh\}

```ts
refresh(): void;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:88](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L88)

显式重读当前输入：源正常时共享任务只重读一次，源失败后重订阅以重试。

#### Returns

`void`

---

### saveOccurrence() \{#saveoccurrence\}

```ts
saveOccurrence(patch): Promise<void>;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:94](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L94)

保存当前发生项；已发布既有行拒绝，draft ECN新行的日期仍由ECN派生，失败保留领域错误。

#### Parameters

| Parameter | Type                                                                          |
| --------- | ----------------------------------------------------------------------------- |
| `patch`   | [`BomOccurrencePatch`](/api/rx-plugin-bom/type-aliases/BomOccurrencePatch.md) |

#### Returns

`Promise`&lt;`void`&gt;

---

### setInput() \{#setinput\}

```ts
setInput(input): void;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:86](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L86)

替换完整查询输入，迟到结果不得覆盖新输入。换目标时展开状态回到默认（只展开根）、编辑器回到初态，
在途加载与保存的结果不再回填（保存照常落库）；同一目标只改参数时两者保留。

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `input`   | [`BomViewInput`](/api/rx-plugin-bom/interfaces/BomViewInput.md) |

#### Returns

`void`

---

### toggle() \{#toggle\}

```ts
toggle(path): void;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:90](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L90)

只切换给定发生项路径的展开状态。

#### Parameters

| Parameter | Type                |
| --------- | ------------------- |
| `path`    | readonly `string`[] |

#### Returns

`void`
