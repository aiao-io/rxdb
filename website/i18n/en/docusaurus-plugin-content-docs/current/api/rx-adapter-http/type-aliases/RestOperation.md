# RestOperation

```ts
type RestOperation = 
  | "fetchMetadata"
  | "findByIds"
  | "create"
  | "update"
  | "delete"
  | "version"
  | "isTableExisted";
```

Defined in: [rx-adapter-http/src/rest.ts:32](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-http/src/rest.ts#L32)

可用模板表达的操作，与 [HttpHandlers](/api/rx-adapter-http/interfaces/HttpHandlers.md) 的七个字段一一对应。
