# FindByIdsHandler

Defined in: [packages/rx-adapter-http/src/http.interface.ts:137](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-http/src/http.interface.ts#L137)

`findByIds` 的协议 mapping。

## Remarks

某块返回的行数**少于**该块 id 数是**合法**结果（远端确实删了），
适配器不会据此重试或补空对象。行带 `updatedAt` 时须是带时区的 ISO 8601（与 metadata 同口径）。

## Methods

### parse() \{#parse\}

```ts
parse(body, ctx): unknown[];
```

Defined in: [packages/rx-adapter-http/src/http.interface.ts:141](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-http/src/http.interface.ts#L141)

解析已 JSON 解码的响应体

#### Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `body`    | `unknown`                                                                 |
| `ctx`     | [`FindByIdsContext`](/api/rx-adapter-http/interfaces/FindByIdsContext.md) |

#### Returns

`unknown`[]

---

### request() \{#request\}

```ts
request(ctx): HttpRequestSpec;
```

Defined in: [packages/rx-adapter-http/src/http.interface.ts:139](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-http/src/http.interface.ts#L139)

产出本块请求描述。纯函数，不碰网络

#### Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `ctx`     | [`FindByIdsContext`](/api/rx-adapter-http/interfaces/FindByIdsContext.md) |

#### Returns

[`HttpRequestSpec`](/api/rx-adapter-http/interfaces/HttpRequestSpec.md)
