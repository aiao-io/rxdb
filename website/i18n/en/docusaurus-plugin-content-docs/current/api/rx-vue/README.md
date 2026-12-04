# rx-vue

Vue 3.5 integration for Aiao RxDB. The package provides dependency injection, reactive query composables, cursor infinite scrolling, async actions, persisted state, entity-change rendering, and sync state.

## Install

```bash
pnpm add @aiao/rx @aiao/rx-vue rxjs vue
```

## Provide a database

```vue
<script lang="ts" setup>
import { provideRxDB } from '@aiao/rx-vue';
import { database } from './database';

provideRxDB(database);
</script>

<template>
  <TodoList />
</template>
```

`provideRxDB` accepts an instance, Promise, factory, or Vue ref. Provider-created instances are destroyed with the provider. Application-owned instances and refs remain application-owned.

## Query data

- `useGet` reads a single ID.
- `useFindOne` and `useFindOneOrFail` read the first match.
- `useFind` and `useFindAll` read matching rows.
- `useFindByCursor` reads a page.
- `useCount` counts matching rows.

Graph API: `useGraphNeighbors`, `useCountNeighbors`, and `useGraphPaths` query entities configured with the graph plugin.

```ts
import { useCount, useFind, useGet } from '@aiao/rx-vue';

const todos = useFind(Todo, { where: { combinator: 'and', rules: [] } });
const todo = useGet(Todo, '00000000-0000-4000-8000-000000000001');
const count = useCount(Todo, { where: { combinator: 'and', rules: [] } });
```

The returned reactive resources expose `value`, `isLoading`, `error`, `hasValue`, and `isEmpty`. Keep the resource object together when consuming it in setup code. `useAction`, `useInfiniteScroll`, `usePersistedState`, `useEntityChange`, and `useSyncState` mirror the corresponding Angular and React APIs.

## Render entity updates

`useEntityChange` observes patches on an existing entity. Expose its `value` ref at the top level so the template unwraps it.

```vue
<script lang="ts" setup>
import { useEntityChange } from '@aiao/rx-vue';

const props = defineProps<{ todo: Todo }>();
const { value: todo } = useEntityChange(() => props.todo, { debounceTime: 200 });
</script>

<template>
  <div>{{ todo?.title }}</div>
</template>
```

Run package tests with:

```bash
pnpm  nx test rx-vue --run
```

Read the [English Vue guide](https://rxdb.aiao.io/en/docs/frameworks/vue) and the [Chinese mirror](https://github.com/aiao-io/rxdb/blob/main/packages/rx-vue/README.zh-CN.md) for the complete API.

Aiao RxDB 的 Vue 3 绑定。
提供依赖注入和响应式 Vue 组合式函数。

## Interfaces

| Interface                                                                    | Description                                                                                                                  |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| [ActionResource](/api/rx-vue/interfaces/ActionResource.md)                   | 被包装后的异步操作。                                                                                                         |
| [EntityChangeOptions](/api/rx-vue/interfaces/EntityChangeOptions.md)         | [useEntityChange](/api/rx-vue/functions/useEntityChange.md) 的时间窗配置。                                                   |
| [EntityChangeResource](/api/rx-vue/interfaces/EntityChangeResource.md)       | 实体 patch 到 Vue 响应式系统的桥接结果。                                                                                     |
| [GraphPath](/api/rx-vue/interfaces/GraphPath.md)                             | 图路径结果                                                                                                                   |
| [InfiniteScrollResource](/api/rx-vue/interfaces/InfiniteScrollResource.md)   | 无限滚动资源。                                                                                                               |
| [NeighborResult](/api/rx-vue/interfaces/NeighborResult.md)                   | 图邻居查询结果（基础）                                                                                                       |
| [PersistedState](/api/rx-vue/interfaces/PersistedState.md)                   | 某个 `namespace + name` 的持久化状态。                                                                                       |
| [RxDBDependencyInjection](/api/rx-vue/interfaces/RxDBDependencyInjection.md) | [makeRxDBDependencyInjector](/api/rx-vue/functions/makeRxDBDependencyInjector.md) 产出的一组互相隔离的 provider / injector。 |
| [RxDBResource](/api/rx-vue/interfaces/RxDBResource.md)                       | 基础查询 hooks 返回的响应式资源。                                                                                            |
| [SyncStateResource](/api/rx-vue/interfaces/SyncStateResource.md)             | [useSyncState](/api/rx-vue/functions/useSyncState.md) 的返回值。                                                             |

## Type Aliases

| Type Alias                                                       | Description                                                           |
| ---------------------------------------------------------------- | --------------------------------------------------------------------- |
| [GraphQueryResult](/api/rx-vue/type-aliases/GraphQueryResult.md) | 带资源截断状态的图查询数组。                                          |
| [RxDBInput](/api/rx-vue/type-aliases/RxDBInput.md)               | `provideRxDB` 接受的数据库形态（Vue 超集）。                          |
| [RxDBRef](/api/rx-vue/type-aliases/RxDBRef.md)                   | injector 返回的只读数据库引用；`undefined` 表示数据库尚未就绪。       |
| [RxDBSource](/api/rx-vue/type-aliases/RxDBSource.md)             | `provideRxDB` 接受的数据库形态：实例、Promise，或返回二者之一的工厂。 |
| [UseOptions](/api/rx-vue/type-aliases/UseOptions.md)             | 查询选项的入参形态：可以是常量、getter、`Ref` 或 `ComputedRef`。      |

## Variables

| Variable                                                | Description |
| ------------------------------------------------------- | ----------- |
| [injectRxDB](/api/rx-vue/variables/injectRxDB.md)       | -           |
| [injectRxDBRef](/api/rx-vue/variables/injectRxDBRef.md) | -           |
| [provideRxDB](/api/rx-vue/variables/provideRxDB.md)     | -           |

## Functions

| Function                                                                          | Description                                                          |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [makeRxDBDependencyInjector](/api/rx-vue/functions/makeRxDBDependencyInjector.md) | 创建一组类型安全的 RxDB Vue 依赖注入函数。                           |
| [useAction](/api/rx-vue/functions/useAction.md)                                   | 把一个异步函数包成带加载状态的可调用 action。                        |
| [useCount](/api/rx-vue/functions/useCount.md)                                     | 统计匹配条件的实体数                                                 |
| [useCountNeighbors](/api/rx-vue/functions/useCountNeighbors.md)                   | 统计图结构中的邻居实体数                                             |
| [useEntityChange](/api/rx-vue/functions/useEntityChange.md)                       | 把实体的 patch 流桥接到 Vue 响应式系统，让原地修改能实时反映到视图。 |
| [useFind](/api/rx-vue/functions/useFind.md)                                       | 查找匹配条件的多个实体                                               |
| [useFindAll](/api/rx-vue/functions/useFindAll.md)                                 | 查找所有实体                                                         |
| [useFindByCursor](/api/rx-vue/functions/useFindByCursor.md)                       | 使用游标分页查找实体                                                 |
| [useFindOne](/api/rx-vue/functions/useFindOne.md)                                 | 查找匹配条件的单个实体                                               |
| [useFindOneOrFail](/api/rx-vue/functions/useFindOneOrFail.md)                     | 查找单个实体，找不到则抛错                                           |
| [useGet](/api/rx-vue/functions/useGet.md)                                         | 通过 ID 获取单个实体                                                 |
| [useGraphNeighbors](/api/rx-vue/functions/useGraphNeighbors.md)                   | 查找图结构中的邻居实体                                               |
| [useGraphPaths](/api/rx-vue/functions/useGraphPaths.md)                           | 查找图中两个实体之间的路径                                           |
| [useInfiniteScroll](/api/rx-vue/functions/useInfiniteScroll.md)                   | 用于游标分页的无限滚动钩子。                                         |
| [usePersistedState](/api/rx-vue/functions/usePersistedState.md)                   | 创建（或复用）一份持久化到 `localStorage` 的命名空间状态。           |
| [useRepositoryQuery](/api/rx-vue/functions/useRepositoryQuery.md)                 | RxDB 仓库查询的核心钩子实现，管理响应式订阅和状态更新。              |
| [useRxDB](/api/rx-vue/functions/useRxDB.md)                                       | 获取当前已就绪的 RxDB 实例。                                         |
| [useRxDBOptional](/api/rx-vue/functions/useRxDBOptional.md)                       | 获取当前已就绪的 RxDB 实例，取不到时返回 `undefined`。               |
| [useRxDBRef](/api/rx-vue/functions/useRxDBRef.md)                                 | 获取已提供的 RxDB 响应式引用。                                       |
| [useSyncState](/api/rx-vue/functions/useSyncState.md)                             | 读取当前数据库的同步状态。                                           |
