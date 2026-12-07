# isIgnorableDetachedVersionEventError()

```ts
function isIgnorableDetachedVersionEventError(error): boolean;
```

Defined in: [rxio-plugin-history/src/detached-event-error.ts:30](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/detached-event-error.ts#L30)

**`Internal`**

判断游离事件任务的错误是否可忽略

## Parameters

| Parameter | Type      | Description    |
| --------- | --------- | -------------- |
| `error`   | `unknown` | 任务抛出的错误 |

## Returns

`boolean`

属于连接拆除噪音时返回 `true`

## Remarks

包括：

- errno 44 = ENODEV（Emscripten IDBFS 连接关闭）
- name === 'AbortError'
- adapter shutdown 错误（统一字符串匹配模式）
