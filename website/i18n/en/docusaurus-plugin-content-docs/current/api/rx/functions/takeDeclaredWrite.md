# takeDeclaredWrite()

```ts
function takeDeclaredWrite(scope): ResolvedTrustedWrite | undefined;
```

Defined in: [packages/rx/src/trusted-write/trusted-write-scope.ts:115](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/trusted-write/trusted-write-scope.ts#L115)

取出并清除这个作用域上的声明

## Parameters

| Parameter | Type     | Description                |
| --------- | -------- | -------------------------- |
| `scope`   | `object` | 声明时用的同一个作用域对象 |

## Returns

\| [`ResolvedTrustedWrite`](/api/rx/interfaces/ResolvedTrustedWrite.md)
\| `undefined`

已解析入口的声明；没有声明时为 `undefined`
