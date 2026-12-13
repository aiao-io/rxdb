# BomTree

Defined in: [packages/rx-plugin-bom-angular/src/bom-tree.ts:138](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-tree.ts#L138)

展示共享可见路径与查询状态的 BOM 树（对齐 React `BomTree`、Vue `BomTree`）。

## Remarks

交互一律经 `commands` 回到共享控制器，不发出组件事件。键盘遵循 WAI-ARIA tree 模式：
方向键移动焦点（ArrowLeft 无父节点时不动），Home/End 跳到首尾，Space 切换展开，
Enter 加载发生项；当前焦点节点不在可见节点中时首行是 Tab 入口。行加载失败的原始错误
只对发起时的那一版节点列表显示：共享状态发布新的节点列表（换输入、换库、刷新出新结果、
展开折叠）即撤下，换之前发起、之后才失败的加载也不回写。

## Constructors

### Constructor

```ts
new BomTree(): BomTree;
```

#### Returns

`BomTree`

## Properties

### commands \{#commands\}

```ts
readonly commands: InputSignal<BomViewCommands>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-tree.ts:143](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-tree.ts#L143)

共享控制器命令，原样透传。

---

### errorText \{#errortext\}

```ts
readonly errorText: (error) => string = bomErrorText;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-tree.ts:152](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-tree.ts#L152)

原样呈现领域错误消息及结构化信息，不在框架层重建业务错误。

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `error`   | `unknown` |

#### Returns

`string`

---

### focused \{#focused\}

```ts
readonly focused: WritableSignal<string | null>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-tree.ts:145](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-tree.ts#L145)

---

### hasFocused \{#hasfocused\}

```ts
readonly hasFocused: Signal<boolean>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-tree.ts:151](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-tree.ts#L151)

---

### interactionError \{#interactionerror\}

```ts
readonly interactionError: Signal<unknown>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-tree.ts:147](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-tree.ts#L147)

行加载失败的原始错误；按节点数组身份失效，对照行编辑器表单错误随 `editor.value` 重置。

---

### rows \{#rows\}

```ts
readonly rows: Signal<readonly ElementRef<HTMLLIElement>[]>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-tree.ts:144](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-tree.ts#L144)

---

### state \{#state\}

```ts
readonly state: InputSignal<BomViewState>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-tree.ts:141](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-tree.ts#L141)

共享控制器发布的视图状态（`useBomView` 的 `state()`）。

## Methods

### edit() \{#edit\}

```ts
edit(node): Promise<void>;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-tree.ts:154](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-tree.ts#L154)

#### Parameters

| Parameter | Type                                                          |
| --------- | ------------------------------------------------------------- |
| `node`    | [`BomViewNode`](/api/rx-plugin-bom/interfaces/BomViewNode.md) |

#### Returns

`Promise`&lt;`void`&gt;

---

### keyDown() \{#keydown\}

```ts
keyDown(
   event,
   _node,
   index
): void;
```

Defined in: [packages/rx-plugin-bom-angular/src/bom-tree.ts:165](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom-angular/src/bom-tree.ts#L165)

#### Parameters

| Parameter | Type                                                          |
| --------- | ------------------------------------------------------------- |
| `event`   | `KeyboardEvent`                                               |
| `_node`   | [`BomViewNode`](/api/rx-plugin-bom/interfaces/BomViewNode.md) |
| `index`   | `number`                                                      |

#### Returns

`void`
