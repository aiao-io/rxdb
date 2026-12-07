# rxio-angular

Angular integration for Aiao RxDB. The package connects RxDB repositories and observables to Angular Signals, dependency injection, change detection, async initialization, infinite scrolling, persisted state, and sync state.

## Install

```bash
pnpm add @aiao/rxio @aiao/rxio-angular rxjs
```

Angular 22 and RxJS 7.8 are the supported baseline. The database core and the adapter remain separate dependencies.

## Provide a database

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRxDB } from '@aiao/rxio-angular';

bootstrapApplication(AppComponent, {
  providers: [provideRxDB(database)]
});
```

`provideRxDB` accepts an `RxDB` instance, a Promise, or a factory returning either. The provider owns and destroys instances it creates from a factory or Promise. An instance supplied by the application remains application-owned.

## Consume queries

- `useGet` reads a single ID.
- `useFindOne` and `useFindOneOrFail` read the first match.
- `useFind` and `useFindAll` read matching rows.
- `useFindByCursor` reads a page.
- `useCount` counts matching rows.

Graph API: `useGraphNeighbors`, `useCountNeighbors`, and `useGraphPaths` query entities configured with the graph plugin.

```ts
import { Component } from '@angular/core';
import { useFind, useGet, useCount } from '@aiao/rxio-angular';

@Component({
  template: `{{ todos.value().length }} todos`
})
export class TodoPage {
  readonly todos = useFind(Todo, { where: { combinator: 'and', rules: [] } });
  readonly todo = useGet(Todo, '00000000-0000-4000-8000-000000000001');
  readonly count = useCount(Todo, { where: { combinator: 'and', rules: [] } });
}
```

The Angular query APIs mirror the React hooks and Vue composables. `useAction`, `useInfiniteScroll`, `usePersistedState`, `useSyncState`, and `RxDBEntityChangeDirective` cover the corresponding interaction and lifecycle cases.

Run package tests with:

```bash
pnpm  nx test rxio-angular --run
```

Read the [English Angular guide](https://rxio.aiao.io/en/docs/frameworks/angular) and the [Chinese mirror](https://github.com/aiao-io/rxio/blob/main/packages/rxio-angular/README.zh-CN.md) for the full API.

Aiao RxDB 的 Angular 绑定。
提供 Signals、依赖注入和变更检测集成。

## Classes

| Class                                                                               | Description                                                                                                                                                |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [InfiniteScrollingList](/api/rxio-angular/classes/InfiniteScrollingList.md)         | 基于游标分页的无限滚动列表。                                                                                                                               |
| [RxDBEntityChangeDirective](/api/rxio-angular/classes/RxDBEntityChangeDirective.md) | RxDB 实体变化指令 如果你使用了 `changeDetection: ChangeDetectionStrategy.OnPush` 那么正在输入的变化不会触发 angular 渲染机制，使用这个指令可以实现实时渲染 |

## Interfaces

| Interface                                                                        | Description                                                            |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [ActionResource](/api/rxio-angular/interfaces/ActionResource.md)                 | [useAction](/api/rxio-angular/functions/useAction.md) 的返回值。       |
| [GraphPath](/api/rxio-angular/interfaces/GraphPath.md)                           | 图路径结果                                                             |
| [InfiniteScrollResource](/api/rxio-angular/interfaces/InfiniteScrollResource.md) | Angular 无限滚动资源。                                                 |
| [NamespacedState](/api/rxio-angular/interfaces/NamespacedState.md)               | 某个 `namespace + name` 的状态入口。                                   |
| [NeighborResult](/api/rxio-angular/interfaces/NeighborResult.md)                 | 图邻居查询结果（基础）                                                 |
| [PersistedState](/api/rxio-angular/interfaces/PersistedState.md)                 | 某个 `namespace + name` 的持久化状态。                                 |
| [RxDBResource](/api/rxio-angular/interfaces/RxDBResource.md)                     | -                                                                      |
| [SyncStateResource](/api/rxio-angular/interfaces/SyncStateResource.md)           | [useSyncState](/api/rxio-angular/functions/useSyncState.md) 的返回值。 |

## Type Aliases

| Type Alias                                                                       | Description                                                           |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [GraphQueryResult](/api/rxio-angular/type-aliases/GraphQueryResult.md)           | 带资源截断状态的图查询数组。                                          |
| [InfiniteScrollOptions](/api/rxio-angular/type-aliases/InfiniteScrollOptions.md) | Angular 无限滚动查询选项或响应式选项读取器。                          |
| [RxDBSource](/api/rxio-angular/type-aliases/RxDBSource.md)                       | `provideRxDB` 接受的数据库形态：实例、Promise，或返回二者之一的工厂。 |
| [UseOptions](/api/rxio-angular/type-aliases/UseOptions.md)                       | 查询选项：可以是静态值，也可以是每次求值时调用的工厂函数。            |

## Functions

| Function                                                                | Description                                                  |
| ----------------------------------------------------------------------- | ------------------------------------------------------------ |
| [provideRxDB](/api/rxio-angular/functions/provideRxDB.md)               | 配置 Angular 注入器使用的 RxDB 实例。                        |
| [useAction](/api/rxio-angular/functions/useAction.md)                   | 把一个异步函数包成带加载状态的可调用 action。                |
| [useCount](/api/rxio-angular/functions/useCount.md)                     | 统计满足条件的实体数量                                       |
| [useCountNeighbors](/api/rxio-angular/functions/useCountNeighbors.md)   | 统计图结构中的邻接数量                                       |
| [useFind](/api/rxio-angular/functions/useFind.md)                       | 查找符合条件的多个实体                                       |
| [useFindAll](/api/rxio-angular/functions/useFindAll.md)                 | 查找全部实体                                                 |
| [useFindByCursor](/api/rxio-angular/functions/useFindByCursor.md)       | 使用游标分页查找实体                                         |
| [useFindOne](/api/rxio-angular/functions/useFindOne.md)                 | 查找第一个匹配条件的实体                                     |
| [useFindOneOrFail](/api/rxio-angular/functions/useFindOneOrFail.md)     | 查找匹配的实体，未找到则抛出错误                             |
| [useGet](/api/rxio-angular/functions/useGet.md)                         | 通过 ID 获取单个实体                                         |
| [useGraphNeighbors](/api/rxio-angular/functions/useGraphNeighbors.md)   | 查找图结构中的邻接实体                                       |
| [useGraphPaths](/api/rxio-angular/functions/useGraphPaths.md)           | 查找图结构中两个实体之间的路径                               |
| [useInfiniteScroll](/api/rxio-angular/functions/useInfiniteScroll.md)   | 从当前 Angular 注入上下文创建无限滚动资源。                  |
| [usePersistedState](/api/rxio-angular/functions/usePersistedState.md)   | 创建（或复用）一份持久化到 `localStorage` 的命名空间状态。   |
| [useRepositoryQuery](/api/rxio-angular/functions/useRepositoryQuery.md) | 将实体仓库的 Observable 查询转换为惰性 Angular Signal 资源。 |
| [useRxDB](/api/rxio-angular/functions/useRxDB.md)                       | 读取当前注入器中的 RxDB 实例。                               |
| [useRxDBOptional](/api/rxio-angular/functions/useRxDBOptional.md)       | 读取当前注入器中的 RxDB 实例，未就绪时返回 `undefined`。     |
| [useState](/api/rxio-angular/functions/useState.md)                     | 创建命名空间下的持久化状态读写入口。                         |
| [useSyncState](/api/rxio-angular/functions/useSyncState.md)             | 读取当前数据库的同步状态。                                   |
