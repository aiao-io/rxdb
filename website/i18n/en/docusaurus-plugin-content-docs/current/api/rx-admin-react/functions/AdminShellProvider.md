# AdminShellProvider()

```ts
function AdminShellProvider(props): ReactElement;
```

Defined in: [packages/rx-admin-react/src/context.tsx:28](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-react/src/context.tsx#L28)

为子树提供外壳，并在挂载期间把外壳绑定到浏览器（快捷键、主题、布局变量、标题）。
为避免首屏闪烁，建议在首次渲染之前就调用 `shell.attach()`；`attach` 幂等。

## Parameters

| Parameter | Type                                                                                   | Description  |
| --------- | -------------------------------------------------------------------------------------- | ------------ |
| `props`   | [`AdminShellProviderProps`](/api/rx-admin-react/interfaces/AdminShellProviderProps.md) | 外壳与子树。 |

## Returns

`ReactElement`

Provider 元素。
