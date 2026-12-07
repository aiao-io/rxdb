# createSystemClock()

```ts
function createSystemClock(): DevToolsClock;
```

Defined in: [v2/clock.ts:61](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/clock.ts#L61)

基于宿主 `Date.now` / `setTimeout` 的真实时钟。

## Returns

[`DevToolsClock`](/api/rxio-devtools/interfaces/DevToolsClock.md)

一个直接委托宿主计时器的 [DevToolsClock](/api/rxio-devtools/interfaces/DevToolsClock.md)。

## Remarks

生产路径（`DevToolsConnector` 与 panel 协商端）的默认值。测试与 conformance driver
应改用 `@aiao/rxio-devtools/testing` 的 `createFakeClock()`。
