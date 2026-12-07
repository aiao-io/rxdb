# React integration

`@aiao/rxio-react` connects rxio to React through a provider and reactive Hooks.

## Install

```bash npm2yarn
npm install @aiao/rxio @aiao/rxio-react
```

## Provide the database

```tsx
import type { RxDB } from '@aiao/rxio';
import { RxDBProvider } from '@aiao/rxio-react';

export function AppRoot({ rxdb }: { rxdb: RxDB }) {
  return (
    <RxDBProvider db={rxdb}>
      <App />
    </RxDBProvider>
  );
}
```

## Subscribe to an entity query

Use the query Hooks from the package inside a component below the provider. The query result follows rxio changes and is cleaned up with the component lifecycle.

```tsx
import { useFind } from '@aiao/rxio-react';

export function TodoList() {
  const todos = useFind(Todo, {
    where: { combinator: 'and', rules: [] },
    orderBy: [{ field: 'createdAt', sort: 'desc' }]
  });

  return (
    <ul>
      {todos.value.map(todo => (
        <li key={todo.id}>{todo.title}</li>
      ))}
    </ul>
  );
}
```

See the [React API reference](/api/rxio-react/README.md) and the runnable React example for the complete Hook set.
