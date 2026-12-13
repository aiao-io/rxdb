# sleep()

```ts
function sleep(ms): Promise<void>;
```

Defined in: [utils/src/async/sleep.ts:10](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/utils/src/async/sleep.ts#L10)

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
