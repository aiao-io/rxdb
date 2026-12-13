# P2PContentLookup

```ts
type P2PContentLookup = (contentHash) => P2PLocalContent | undefined | Promise<P2PLocalContent | undefined>;
```

Defined in: [packages/rx-plugin-p2p/src/files-protocol.ts:25](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/files-protocol.ts#L25)

按内容哈希查本端持有的文件；没有时返回 undefined。

## Parameters

| Parameter     | Type     |
| ------------- | -------- |
| `contentHash` | `string` |

## Returns

\| [`P2PLocalContent`](/api/rx-plugin-p2p/interfaces/P2PLocalContent.md)
\| `undefined`
\| `Promise`&lt;[`P2PLocalContent`](/api/rx-plugin-p2p/interfaces/P2PLocalContent.md) \| `undefined`&gt;
