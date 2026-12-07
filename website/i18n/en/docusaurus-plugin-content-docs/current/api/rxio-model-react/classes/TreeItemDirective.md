# TreeItemDirective

Defined in: [rxio-model-react/src/query-builder/tree-select/tree-select.tsx:52](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/tree-select/tree-select.tsx#L52)

树节点高亮指令（Angular 侧 `TreeItemDirective` 的 React 等价物）。

## Remarks

React 树形选择的激活态由组件内部索引管理，本类保留公开 API 面的对称性；
自定义主题需要按 `Highlightable` 约定与树节点交互时使用。

## Constructors

### Constructor

```ts
new TreeItemDirective(): TreeItemDirective;
```

#### Returns

`TreeItemDirective`

## Accessors

### isActive \{#isactive\}

#### Get Signature

```ts
get isActive(): boolean;
```

Defined in: [rxio-model-react/src/query-builder/tree-select/tree-select.tsx:56](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/tree-select/tree-select.tsx#L56)

当前节点是否处于激活（高亮）状态。

##### Returns

`boolean`

## Methods

### setActiveStyles() \{#setactivestyles\}

```ts
setActiveStyles(): void;
```

Defined in: [rxio-model-react/src/query-builder/tree-select/tree-select.tsx:61](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/tree-select/tree-select.tsx#L61)

设置激活样式（键盘导航命中时）。

#### Returns

`void`

---

### setInactiveStyles() \{#setinactivestyles\}

```ts
setInactiveStyles(): void;
```

Defined in: [rxio-model-react/src/query-builder/tree-select/tree-select.tsx:66](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/query-builder/tree-select/tree-select.tsx#L66)

清除激活样式。

#### Returns

`void`
