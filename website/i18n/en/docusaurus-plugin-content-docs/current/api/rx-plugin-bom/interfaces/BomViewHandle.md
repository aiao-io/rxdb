# BomViewHandle

Defined in: [packages/rx-plugin-bom/src/view-types.ts:100](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L100)

共享控制器；框架层负责订阅并在销毁时释放。

## Extends

- [`BomViewCommands`](/api/rx-plugin-bom/interfaces/BomViewCommands.md)

## Properties

### state$ \{#state\}

```ts
readonly state$: Observable<BomViewState>;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:102](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L102)

首次订阅启动查询，最后订阅释放后可重新订阅。

## Methods

### calculate() \{#calculate\}

```ts
calculate(): Promise<ExplosionResult>;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:96](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L96)

重读当前完整输入；数量错误、未裁决候选、截断或读取期间输入被替换时明确拒绝。

#### Returns

`Promise`&lt;[`ExplosionResult`](/api/rx-plugin-bom/interfaces/ExplosionResult.md)&gt;

#### Inherited from

[`BomViewCommands`](/api/rx-plugin-bom/interfaces/BomViewCommands.md).[`calculate`](/api/rx-plugin-bom/interfaces/BomViewCommands.md#calculate)

---

### destroy() \{#destroy\}

```ts
destroy(): void;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:104](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L104)

结束订阅与状态流；销毁后新订阅立即完成、命令拒绝，重复销毁幂等。

#### Returns

`void`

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

#### Inherited from

[`BomViewCommands`](/api/rx-plugin-bom/interfaces/BomViewCommands.md).[`loadOccurrence`](/api/rx-plugin-bom/interfaces/BomViewCommands.md#loadoccurrence)

---

### refresh() \{#refresh\}

```ts
refresh(): void;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:88](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L88)

显式重读当前输入：源正常时共享任务只重读一次，源失败后重订阅以重试。

#### Returns

`void`

#### Inherited from

[`BomViewCommands`](/api/rx-plugin-bom/interfaces/BomViewCommands.md).[`refresh`](/api/rx-plugin-bom/interfaces/BomViewCommands.md#refresh)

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

#### Inherited from

[`BomViewCommands`](/api/rx-plugin-bom/interfaces/BomViewCommands.md).[`saveOccurrence`](/api/rx-plugin-bom/interfaces/BomViewCommands.md#saveoccurrence)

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

#### Inherited from

[`BomViewCommands`](/api/rx-plugin-bom/interfaces/BomViewCommands.md).[`setInput`](/api/rx-plugin-bom/interfaces/BomViewCommands.md#setinput)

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

#### Inherited from

[`BomViewCommands`](/api/rx-plugin-bom/interfaces/BomViewCommands.md).[`toggle`](/api/rx-plugin-bom/interfaces/BomViewCommands.md#toggle)
