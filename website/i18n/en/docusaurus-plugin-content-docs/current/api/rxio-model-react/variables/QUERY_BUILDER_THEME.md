# QUERY_BUILDER_THEME

```ts
const QUERY_BUILDER_THEME: Context<QueryBuilderTheme | undefined>;
```

Defined in: [rxio-model-react/src/query-builder/theme/query-builder-theme.tsx:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/query-builder/theme/query-builder-theme.tsx#L38)

QueryBuilder 主题 context（Angular 侧 `QUERY_BUILDER_THEME` InjectionToken 的 React 等价物）。

## Example

```tsx
<QueryBuilderThemeProvider theme={MY_THEME}>
  <QueryBuilder fields={fields} />
</QueryBuilderThemeProvider>
```
