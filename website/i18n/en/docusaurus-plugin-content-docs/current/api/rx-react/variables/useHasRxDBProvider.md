# useHasRxDBProvider

```ts
const useHasRxDBProvider: () => boolean = defaultProvider.useHasRxDBProvider;
```

Defined in: [rx-react/src/rx-react.tsx:407](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-react/src/rx-react.tsx#L407)

组件树中有没有最近的 [RxDBProvider](/api/rx-react/variables/RxDBProvider.md)。

## Returns

`boolean`

有 Provider 时为 `true`，不论数据库是否就绪、异步 source 是否创建失败；没有时为 `false`

## Remarks

与 [useRxDBOptional](/api/rx-react/variables/useRxDBOptional.md) 配合区分它的两种 `undefined`：「组件树里根本没有 Provider」
（本 hook 为 `false`，组件按独立形态运行，不该等数据库）与「有 Provider 但异步 source 还在解析
或已失败」（本 hook 为 `true`，应渲染 loading 态并拦截依赖数据库的操作）。

只认同一套 context：[makeRxDBProvider](/api/rx-react/functions/makeRxDBProvider.md) 创建的 Provider 不会让它为 `true`，
那一套请用它自己返回的 `useHasRxDBProvider`。

## Example

```tsx
const database = useRxDBOptional();
const hasProvider = useHasRxDBProvider();
if (hasProvider && !database) return <Loading />; // 有 Provider：等它就绪（或展示创建失败）
return <Form database={database} />; // 已就绪，或没有 Provider、按独立形态运行
```
