# provideQueryBuilderTheme()

```ts
function provideQueryBuilderTheme(theme): void;
```

Defined in: [rxio-model-vue/src/query-builder/theme/query-builder-theme.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-vue/src/query-builder/theme/query-builder-theme.ts#L41)

提供自定义查询构建器主题（须在组件的 `setup` 阶段调用）。

## Parameters

| Parameter | Type                                                                       | Description |
| --------- | -------------------------------------------------------------------------- | ----------- |
| `theme`   | [`QueryBuilderTheme`](/api/rxio-model-vue/interfaces/QueryBuilderTheme.md) | 主题配置    |

## Returns

`void`

## Example

```typescript
// 在应用根组件提供自定义主题
setup() {
  provideQueryBuilderTheme(MY_QUERY_BUILDER_THEME);
}
```
