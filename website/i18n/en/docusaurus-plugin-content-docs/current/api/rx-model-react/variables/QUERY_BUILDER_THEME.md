# QUERY_BUILDER_THEME

```ts
const QUERY_BUILDER_THEME: Context<QueryBuilderTheme | undefined>;
```

Defined in: [rx-model-react/src/query-builder/theme/query-builder-theme.tsx:38](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/query-builder/theme/query-builder-theme.tsx#L38)

QueryBuilder 主题 context（Angular 侧 `QUERY_BUILDER_THEME` InjectionToken 的 React 等价物）。

## Example

```tsx
<QueryBuilderThemeProvider theme={MY_THEME}>
  <QueryBuilder fields={fields} />
</QueryBuilderThemeProvider>
```
