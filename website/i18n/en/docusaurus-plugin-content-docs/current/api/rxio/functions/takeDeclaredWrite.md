# takeDeclaredWrite()

```ts
function takeDeclaredWrite(scope): ResolvedTrustedWrite | undefined;
```

Defined in: [rxio/src/trusted-write/trusted-write-scope.ts:115](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/trusted-write/trusted-write-scope.ts#L115)

取出并清除这个作用域上的声明

## Parameters

| Parameter | Type     | Description                |
| --------- | -------- | -------------------------- |
| `scope`   | `object` | 声明时用的同一个作用域对象 |

## Returns

\| [`ResolvedTrustedWrite`](/api/rxio/interfaces/ResolvedTrustedWrite.md)
\| `undefined`

已解析入口的声明；没有声明时为 `undefined`
