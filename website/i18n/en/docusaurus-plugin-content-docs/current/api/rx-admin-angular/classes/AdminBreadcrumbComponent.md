# AdminBreadcrumbComponent

Defined in: [packages/rx-admin-angular/src/layout/breadcrumb.component.ts:17](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-angular/src/layout/breadcrumb.component.ts#L17)

面包屑：当前页在菜单中的路径。偏好关闭、只有一级且要求隐藏、或没有匹配时不渲染。

## Constructors

### Constructor

```ts
new AdminBreadcrumbComponent(): AdminBreadcrumbComponent;
```

#### Returns

`AdminBreadcrumbComponent`

## Properties

### breadcrumb \{#breadcrumb\}

```ts
protected readonly breadcrumb: Signal<{
  enable: boolean;
  hideOnlyOne: boolean;
  showHome: boolean;
  showIcon: boolean;
  styleType: BreadcrumbStyle;
}>;
```

Defined in: [packages/rx-admin-angular/src/layout/breadcrumb.component.ts:23](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-angular/src/layout/breadcrumb.component.ts#L23)

---

### items \{#items\}

```ts
protected readonly items: Signal<BreadcrumbItem<LucideIconInput>[]>;
```

Defined in: [packages/rx-admin-angular/src/layout/breadcrumb.component.ts:21](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-angular/src/layout/breadcrumb.component.ts#L21)

---

### prefs \{#prefs\}

```ts
protected readonly prefs: Signal<AdminPreferences>;
```

Defined in: [packages/rx-admin-angular/src/layout/breadcrumb.component.ts:22](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-angular/src/layout/breadcrumb.component.ts#L22)

---

### t \{#t\}

```ts
protected readonly t: (key, params?) => string;
```

Defined in: [packages/rx-admin-angular/src/layout/breadcrumb.component.ts:20](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-angular/src/layout/breadcrumb.component.ts#L20)

翻译外壳文案。

#### Parameters

| Parameter | Type                                | Description |
| --------- | ----------------------------------- | ----------- |
| `key`     | `string`                            | 文案键。    |
| `params?` | `Record`&lt;`string`, `unknown`&gt; | ICU 参数。  |

#### Returns

`string`

---

### visible \{#visible\}

```ts
protected readonly visible: Signal<boolean>;
```

Defined in: [packages/rx-admin-angular/src/layout/breadcrumb.component.ts:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-angular/src/layout/breadcrumb.component.ts#L24)

## Methods

### go() \{#go\}

```ts
protected go(event, item): void;
```

Defined in: [packages/rx-admin-angular/src/layout/breadcrumb.component.ts:30](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-angular/src/layout/breadcrumb.component.ts#L30)

#### Parameters

| Parameter | Type                                                                                    |
| --------- | --------------------------------------------------------------------------------------- |
| `event`   | `MouseEvent`                                                                            |
| `item`    | [`BreadcrumbItem`](/api/rx-admin/interfaces/BreadcrumbItem.md)&lt;`LucideIconInput`&gt; |

#### Returns

`void`
