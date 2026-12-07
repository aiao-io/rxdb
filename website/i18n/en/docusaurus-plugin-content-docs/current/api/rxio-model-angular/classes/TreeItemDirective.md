# TreeItemDirective

Defined in: [rxio-model-angular/src/query-builder/tree-select/tree-select.component.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/tree-select/tree-select.component.ts#L59)

树节点 Directive，实现 CDK Highlightable 接口

用于 ActiveDescendantKeyManager 管理键盘导航时的激活样式。
`exportAs: 'rxdbTreeItem'` 允许模板中通过 `#ref="rxdbTreeItem"` 访问实例。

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

Defined in: [rxio-model-angular/src/query-builder/tree-select/tree-select.component.ts:61](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/tree-select/tree-select.component.ts#L61)

## Methods

### setActiveStyles() \{#setactivestyles\}

```ts
setActiveStyles(): void;
```

Defined in: [rxio-model-angular/src/query-builder/tree-select/tree-select.component.ts:63](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/tree-select/tree-select.component.ts#L63)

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

Defined in: [rxio-model-angular/src/query-builder/tree-select/tree-select.component.ts:67](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/query-builder/tree-select/tree-select.component.ts#L67)

Applies the styles for an inactive item to this item.

#### Returns

`void`

#### Implementation of

`Highlightable.setInactiveStyles`
