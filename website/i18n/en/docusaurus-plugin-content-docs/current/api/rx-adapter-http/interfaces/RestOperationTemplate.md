# RestOperationTemplate

Defined in: [packages/rx-adapter-http/src/rest.ts:36](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-http/src/rest.ts#L36)

单个操作的路径模板与方法覆盖。

## Properties

### method? \{#method\}

```ts
method?: HttpMethod;
```

Defined in: [packages/rx-adapter-http/src/rest.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-http/src/rest.ts#L40)

缺省取该操作的默认方法，见 [createRestHandlers](/api/rx-adapter-http/functions/createRestHandlers.md)

---

### path \{#path\}

```ts
path: string;
```

Defined in: [packages/rx-adapter-http/src/rest.ts:38](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-http/src/rest.ts#L38)

相对 `baseUrl` 的路径模板（也可给绝对 URL），占位符写作 `:entity` / `:id`
