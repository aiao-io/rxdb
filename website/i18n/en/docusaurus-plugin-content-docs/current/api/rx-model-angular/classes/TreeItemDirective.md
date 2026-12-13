# TreeItemDirective

Defined in: [packages/rx-model-angular/src/query-builder/tree-select/tree-select.component.ts:37](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/query-builder/tree-select/tree-select.component.ts#L37)

树节点 Directive，实现 CDK Highlightable 接口

保留给使用 CDK 高亮接口的调用方。
`exportAs: 'rxTreeItem'` 允许模板中通过 `#ref="rxTreeItem"` 访问实例。

## Implements

- `Highlightable`

## Constructors

### Constructor

```ts
new TreeItemDirective(): TreeItemDirective;
```

#### Returns

`TreeItemDirective`

## Properties

### isActive \{#isactive\}

```ts
readonly isActive: Signal<boolean>;
```

Defined in: [packages/rx-model-angular/src/query-builder/tree-select/tree-select.component.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/query-builder/tree-select/tree-select.component.ts#L39)

## Methods

### setActiveStyles() \{#setactivestyles\}

```ts
setActiveStyles(): void;
```

Defined in: [packages/rx-model-angular/src/query-builder/tree-select/tree-select.component.ts:41](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/query-builder/tree-select/tree-select.component.ts#L41)

Applies the styles for an active item to this item.

#### Returns

`void`

#### Implementation of

`Highlightable.setActiveStyles`

---

### setInactiveStyles() \{#setinactivestyles\}

```ts
setInactiveStyles(): void;
```

Defined in: [packages/rx-model-angular/src/query-builder/tree-select/tree-select.component.ts:45](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/query-builder/tree-select/tree-select.component.ts#L45)

Applies the styles for an inactive item to this item.

#### Returns

`void`

#### Implementation of

`Highlightable.setInactiveStyles`
