# rxio-react

React 19 integration for Aiao RxDB. The package provides the database provider, reactive query hooks, graph queries, cursor infinite scrolling, async actions, persisted state, entity-change rendering, and sync state.

## Install

```bash
pnpm add @aiao/rxio @aiao/rxio-react rxjs react react-dom
```

## Provide a database

```tsx
import { RxDBProvider } from '@aiao/rxio-react';

export function App() {
  return (
    <RxDBProvider db={database}>
      <TodoList />
    </RxDBProvider>
  );
}
```

A provider can receive an instance, Promise, or factory through the package's `RxDBSource` contract. Provider-created instances are destroyed with the provider. Application-owned instances remain application-owned.

## Query data

- `useGet` reads a single ID.
- `useFindOne` and `useFindOneOrFail` read the first match.
- `useFind` and `useFindAll` read matching rows.
- `useFindByCursor` reads a page.
- `useCount` counts matching rows.

Graph API: `useGraphNeighbors`, `useCountNeighbors`, and `useGraphPaths` query entities configured with the graph plugin.

```tsx
import { useCount, useFind, useGet } from '@aiao/rxio-react';

export function TodoList() {
  const todos = useFind(Todo, { where: { combinator: 'and', rules: [] } });
  const todo = useGet(Todo, '00000000-0000-4000-8000-000000000001');
  const count = useCount(Todo, { where: { combinator: 'and', rules: [] } });

  return <div>{count.value} todos</div>;
}
```

Query resources expose a current `value`, `isLoading`, `error`, `hasValue`, and `isEmpty` state. Read these properties during render. `useAction`, `useInfiniteScroll`, `usePersistedState`, `useEntityChange`, and `useSyncState` use the same lifecycle semantics as the Angular and Vue bindings.

Run package tests with:

```bash
pnpm  nx test rxio-react --run
```

Read the [English React guide](https://rxio.aiao.io/en/docs/frameworks/react) and the [Chinese mirror](https://github.com/aiao-io/rxio/blob/main/packages/rxio-react/README.zh-CN.md) for the complete API.

Aiao RxDB 的 React 绑定。
提供数据库 Provider 和响应式 React Hooks。

## Interfaces

| Interface                                                                      | Description                                                                    |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| [ActionResource](/api/rxio-react/interfaces/ActionResource.md)                 | [useAction](/api/rxio-react/functions/useAction.md) 的返回值。                 |
| [EntityChangeOptions](/api/rxio-react/interfaces/EntityChangeOptions.md)       | [useEntityChange](/api/rxio-react/functions/useEntityChange.md) 的时间窗配置。 |
| [EntityChangeResource](/api/rxio-react/interfaces/EntityChangeResource.md)     | 实体 patch 到 React 渲染的桥接结果。                                           |
| [GraphPath](/api/rxio-react/interfaces/GraphPath.md)                           | 图路径结果                                                                     |
| [InfiniteScrollResource](/api/rxio-react/interfaces/InfiniteScrollResource.md) | -                                                                              |
| [NeighborResult](/api/rxio-react/interfaces/NeighborResult.md)                 | 图邻居查询结果（基础）                                                         |
| [PersistedState](/api/rxio-react/interfaces/PersistedState.md)                 | 某个 `namespace + name` 的持久化状态。                                         |
| [ProviderProps](/api/rxio-react/interfaces/ProviderProps.md)                   | [RxDBProvider](/api/rxio-react/variables/RxDBProvider.md) 的 props。           |
| [RxDBProviderSet](/api/rxio-react/interfaces/RxDBProviderSet.md)               | 一组相互隔离的 RxDB Provider 与读取 hook。                                     |
| [RxDBResource](/api/rxio-react/interfaces/RxDBResource.md)                     | React 查询 hook 在当前 render 返回的资源快照。                                 |

## Type Aliases

| Type Alias                                                             | Description                                                                                  |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [GraphQueryResult](/api/rxio-react/type-aliases/GraphQueryResult.md)   | 带资源截断状态的图查询数组。                                                                 |
| [RxDBProviderType](/api/rxio-react/type-aliases/RxDBProviderType.md)   | RxDB Provider 组件类型。                                                                     |
| [RxDBSource](/api/rxio-react/type-aliases/RxDBSource.md)               | `RxDBProvider` 接受的数据库形态：实例、Promise，或返回二者之一的工厂。                       |
| [SyncStateResource](/api/rxio-react/type-aliases/SyncStateResource.md) | [useSyncState](/api/rxio-react/functions/useSyncState.md) 在当前 render 返回的同步状态快照。 |
| [UseOptions](/api/rxio-react/type-aliases/UseOptions.md)               | React 查询 hook 接受的选项形态。                                                             |
| [UseRxDB](/api/rxio-react/type-aliases/UseRxDB.md)                     | 从显式参数或最近的 Provider 读取 RxDB 的 hook 类型；未就绪时抛错。                           |
| [UseRxDBOptional](/api/rxio-react/type-aliases/UseRxDBOptional.md)     | 从显式参数或最近的 Provider 读取 RxDB 的 hook 类型；未就绪时返回 `undefined`。               |

## Variables

| Variable                                                              | Description                                                                                                         |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| [RxDBProvider](/api/rxio-react/variables/RxDBProvider.md)             | 默认 RxDB Provider；`db` 可以是实例、Promise 或工厂，见 [RxDBSource](/api/rxio-react/type-aliases/RxDBSource.md)。  |
| [useHasRxDBProvider](/api/rxio-react/variables/useHasRxDBProvider.md) | 组件树中有没有最近的 [RxDBProvider](/api/rxio-react/variables/RxDBProvider.md)。                                    |
| [useRxDB](/api/rxio-react/variables/useRxDB.md)                       | 读取显式传入的 RxDB，或最近的 [RxDBProvider](/api/rxio-react/variables/RxDBProvider.md)。                           |
| [useRxDBOptional](/api/rxio-react/variables/useRxDBOptional.md)       | 读取显式传入的 RxDB，或最近的 [RxDBProvider](/api/rxio-react/variables/RxDBProvider.md)，取不到时返回 `undefined`。 |

## Functions

| Function                                                              | Description                                                      |
| --------------------------------------------------------------------- | ---------------------------------------------------------------- |
| [makeRxDBProvider](/api/rxio-react/functions/makeRxDBProvider.md)     | 创建隔离的 RxDB React context 与访问 hook。                      |
| [useAction](/api/rxio-react/functions/useAction.md)                   | 把一个异步函数包装成带在途状态的 action。                        |
| [useCount](/api/rxio-react/functions/useCount.md)                     | 统计匹配实体数量。                                               |
| [useCountNeighbors](/api/rxio-react/functions/useCountNeighbors.md)   | 统计图实体的邻居数量。                                           |
| [useEntityChange](/api/rxio-react/functions/useEntityChange.md)       | 把实体的 patch 流桥接到 React 渲染，让原地修改能实时反映到视图。 |
| [useFind](/api/rxio-react/functions/useFind.md)                       | 查找多个匹配实体。                                               |
| [useFindAll](/api/rxio-react/functions/useFindAll.md)                 | 查找全部实体。                                                   |
| [useFindByCursor](/api/rxio-react/functions/useFindByCursor.md)       | 使用游标分页查找实体。                                           |
| [useFindOne](/api/rxio-react/functions/useFindOne.md)                 | 查找第一个匹配实体。                                             |
| [useFindOneOrFail](/api/rxio-react/functions/useFindOneOrFail.md)     | 查找第一个匹配实体，仓库未找到时把错误写入资源。                 |
| [useGet](/api/rxio-react/functions/useGet.md)                         | 通过 ID 获取单个实体。                                           |
| [useGraphNeighbors](/api/rxio-react/functions/useGraphNeighbors.md)   | 查找图实体的邻居。                                               |
| [useGraphPaths](/api/rxio-react/functions/useGraphPaths.md)           | 查找图实体之间的路径。                                           |
| [useInfiniteScroll](/api/rxio-react/functions/useInfiniteScroll.md)   | 使用 RxDB 游标查询提供无限滚动状态。                             |
| [usePersistedState](/api/rxio-react/functions/usePersistedState.md)   | 创建（或复用）一份持久化到 `localStorage` 的命名空间状态。       |
| [useRepositoryQuery](/api/rxio-react/functions/useRepositoryQuery.md) | 把实体静态仓库的 Observable 查询接入 React render 生命周期。     |
| [useSyncState](/api/rxio-react/functions/useSyncState.md)             | 读取当前数据库的同步状态。                                       |
