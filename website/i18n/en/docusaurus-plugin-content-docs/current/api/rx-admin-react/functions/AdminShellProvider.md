# AdminShellProvider()

```ts
function AdminShellProvider(props): ReactElement;
```

Defined in: [rx-admin-react/src/context.tsx:28](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-react/src/context.tsx#L28)

为子树提供外壳，并在挂载期间把外壳绑定到浏览器（快捷键、主题、布局变量、标题）。
为避免首屏闪烁，建议在首次渲染之前就调用 `shell.attach()`；`attach` 幂等。

## Parameters

| Parameter | Type                                                                                   | Description  |
| --------- | -------------------------------------------------------------------------------------- | ------------ |
| `props`   | [`AdminShellProviderProps`](/api/rx-admin-react/interfaces/AdminShellProviderProps.md) | 外壳与子树。 |

## Returns

`ReactElement`

Provider 元素。
