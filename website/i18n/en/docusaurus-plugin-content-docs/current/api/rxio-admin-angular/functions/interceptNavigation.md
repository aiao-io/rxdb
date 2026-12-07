# interceptNavigation()

```ts
function interceptNavigation(event, go): void;
```

Defined in: [rxio-admin-angular/src/layout/intercept-navigation.ts:6](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-admin-angular/src/layout/intercept-navigation.ts#L6)

普通左键点击由外壳接管为 SPA 导航；带修饰键、中键仍交给浏览器（新标签打开）。

## Parameters

| Parameter | Type         | Description |
| --------- | ------------ | ----------- |
| `event`   | `MouseEvent` | 点击事件。  |
| `go`      | () => `void` | 导航动作。  |

## Returns

`void`
