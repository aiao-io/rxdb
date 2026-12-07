# sleep()

```ts
function sleep(ms): Promise<void>;
```

Defined in: [utils/src/async/sleep.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/utils/src/async/sleep.ts#L10)

等待指定的毫秒数

## Parameters

| Parameter | Type     | Description  |
| --------- | -------- | ------------ |
| `ms`      | `number` | 等待的毫秒数 |

## Returns

`Promise`&lt;`void`&gt;

Promise，在指定时间后resolve

## Example

```ts
// 等待1秒
await sleep(1000);
console.log('1秒后执行');
```
