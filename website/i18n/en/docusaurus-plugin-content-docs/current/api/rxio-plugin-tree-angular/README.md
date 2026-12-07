# rxio-plugin-tree-angular

[`@aiao/rxio-plugin-tree`](/api/rxio-plugin-tree/README.md) 的 Angular 集成层。把四个树查询接到 Angular signal。

## 安装

```bash
pnpm add @aiao/rxio @aiao/rxio-plugin-tree @aiao/rxio-angular @aiao/rxio-plugin-tree-angular @angular/core rxjs
```

## 用法

```typescript
import { Component, input } from '@angular/core';
import { useCountDescendants, useFindDescendants } from '@aiao/rxio-plugin-tree-angular';

@Component({
  selector: 'app-category-tree',
  template: `
    @if (children.error(); as error) {
      <p role="alert">{{ error.message }}</p>
    } @else {
      <h2>共 {{ total.value() }} 个后代</h2>
      <ul>
        @for (node of children.value(); track node.id) {
          <li>{{ node.name }}</li>
        }
      </ul>
    }
  `
})
export class CategoryTreeComponent {
  readonly rootId = input.required<string>();

  protected readonly children = useFindDescendants(Category, () => ({ entityId: this.rootId(), level: 1 }));
  protected readonly total = useCountDescendants(Category, () => ({ entityId: this.rootId() }));
}
```

四个函数必须在注入上下文里调用（字段初始化器或 `runInInjectionContext`）。它们依赖插件注册的 `TreeRepository`，应用必须先 `rxdb.use(rxDBPluginTree)` 再 `init()`。

## API

| 函数                  | 仓储方法           | 结果类型                          | 默认值 |
| --------------------- | ------------------ | --------------------------------- | ------ |
| `useFindDescendants`  | `findDescendants`  | `RxDBResource<InstanceType<T>[]>` | `[]`   |
| `useCountDescendants` | `countDescendants` | `RxDBResource<number>`            | `0`    |
| `useFindAncestors`    | `findAncestors`    | `RxDBResource<InstanceType<T>[]>` | `[]`   |
| `useCountAncestors`   | `countAncestors`   | `RxDBResource<number>`            | `0`    |

都是 [`useRepositoryQuery`](/api/rxio-angular/README.md) 的薄包装：只决定「查哪个仓储方法、默认值是什么」，订阅与销毁全部由 `@aiao/rxio-angular` 负责。`RxDBResource` 的每个字段都是 signal，读值要带括号。

泛型收紧到 `TreeEntityType`：实例不满足 `ITreeEntity`（缺 `createdAt` / `updatedAt`）的实体在编译期就被拒。

三框架同功能对称：React 见 [`@aiao/rxio-plugin-tree-react`](/api/rxio-plugin-tree-react/README.md)，Vue 见 [`@aiao/rxio-plugin-tree-vue`](/api/rxio-plugin-tree-vue/README.md)。

## 迁移

这四个函数曾由 `@aiao/rxio-angular` 导出。改从本包取，见 [tree-split 迁移说明](https://github.com/aiao-io/rxio/blob/main/website/docs/migration/tree-split.md)。

## License

[MIT](https://github.com/aiao-io/rxio/blob/main/LICENSE)

rxio-plugin-tree-angular - Angular 集成层

提供 `useFindDescendants` / `useCountDescendants` / `useFindAncestors` / `useCountAncestors`
四个函数，把 `@aiao/rxio-plugin-tree` 注册的树查询接到 Angular signal。
命名与 React / Vue 绑定层一致。

## Remarks

这四个函数依赖插件注册的 `TreeRepository`，应用必须先 `rxdb.use(rxDBPluginTree)`。

## Functions

| Function                                                                              | Description                |
| ------------------------------------------------------------------------------------- | -------------------------- |
| [useCountAncestors](/api/rxio-plugin-tree-angular/functions/useCountAncestors.md)     | 统计树结构中的祖先数量     |
| [useCountDescendants](/api/rxio-plugin-tree-angular/functions/useCountDescendants.md) | 统计树结构中的子孙数量     |
| [useFindAncestors](/api/rxio-plugin-tree-angular/functions/useFindAncestors.md)       | 查找树结构中的所有祖先实体 |
| [useFindDescendants](/api/rxio-plugin-tree-angular/functions/useFindDescendants.md)   | 查找树结构中的所有子孙实体 |
