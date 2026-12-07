# P2PContentLookup

```ts
type P2PContentLookup = (contentHash) => P2PLocalContent | undefined | Promise<P2PLocalContent | undefined>;
```

Defined in: [rxio-plugin-p2p/src/files-protocol.ts:25](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/files-protocol.ts#L25)

按内容哈希查本端持有的文件；没有时返回 undefined。

## Parameters

| Parameter     | Type     |
| ------------- | -------- |
| `contentHash` | `string` |

## Returns

\| [`P2PLocalContent`](/api/rxio-plugin-p2p/interfaces/P2PLocalContent.md)
\| `undefined`
\| `Promise`&lt;[`P2PLocalContent`](/api/rxio-plugin-p2p/interfaces/P2PLocalContent.md) \| `undefined`&gt;
