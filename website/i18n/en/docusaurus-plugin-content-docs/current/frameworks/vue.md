# Vue integration

`@aiao/rxio-vue` provides Vue 3 Composables backed by Vue provide/inject and reactive subscriptions.

## Install

```bash npm2yarn
npm install @aiao/rxio @aiao/rxio-vue
```

## Provide the database

Call `provideRxDB` from a component setup function that is an ancestor of the consuming components.

```vue
<script lang="ts" setup>
import { provideRxDB } from '@aiao/rxio-vue';

provideRxDB(rxdb);
</script>

<template>
  <TodoList />
</template>
```

## Subscribe to a query

```vue
<script lang="ts" setup>
import { useFind } from '@aiao/rxio-vue';

const todos = useFind(Todo, {
  where: { combinator: 'and', rules: [] },
  orderBy: [{ field: 'createdAt', sort: 'desc' }]
});
</script>

<template>
  <ul>
    <li v-for="todo in todos.value" :key="todo.id">{{ todo.title }}</li>
  </ul>
</template>
```

See the [Vue API reference](/api/rxio-vue/README.md) and the runnable Vue example for lifecycle and query details.
