# ENTITY_REMOTE_CREATE_EVENT

```ts
const ENTITY_REMOTE_CREATE_EVENT: 'ENTITY_REMOTE_CREATE';
```

Defined in: [rxio/src/rxio-events.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L36)

远端有一行新建了

## Remarks

三个 `ENTITY_REMOTE_*` 与对应的 `ENTITY_LOCAL_*` 是**两套**，因为载荷形状不同：
远端事件只带 `data`，没有 `patch` / `inversePatch`——远端变更不参与本地 undo/redo，
逆向补丁在这里没有意义。

`data` 里有哪些字段由远端适配器决定，不保证是整行，靠载荷的 `id` 认出是哪一行。
`@aiao/rxio-adapter-supabase` 的变更通知不带行内容（US-225），`data` 只有 `{ id }`：
要内容就按 `id` 拉取，内容以订阅者自己的身份读，读不读得到由远端的权限裁决。
