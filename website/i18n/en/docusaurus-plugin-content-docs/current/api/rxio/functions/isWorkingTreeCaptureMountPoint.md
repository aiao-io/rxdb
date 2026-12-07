# isWorkingTreeCaptureMountPoint()

```ts
function isWorkingTreeCaptureMountPoint(signature): boolean;
```

Defined in: [rxio/src/capture/capture-mount-points.ts:165](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/capture/capture-mount-points.ts#L165)

判定一个写原语签名是否为捕获挂载点

## Parameters

| Parameter   | Type                                                                                               | Description        |
| ----------- | -------------------------------------------------------------------------------------------------- | ------------------ |
| `signature` | [`WorkingTreeWritePrimitiveSignature`](/api/rxio/interfaces/WorkingTreeWritePrimitiveSignature.md) | 待判定的写原语签名 |

## Returns

`boolean`

命中 [WORKING\_TREE\_CAPTURE\_MOUNT\_POINTS](/api/rxio/variables/WORKING_TREE_CAPTURE_MOUNT_POINTS.md) 时为 `true`

## Remarks

三项**全等**才算命中：宿主基类、方法名、形参名序列。少比对任何一项都会把远端 `mergeChanges`
或改名后的本地重载判成挂载点。

## Example

```ts
isWorkingTreeCaptureMountPoint({
  host: 'RxDBAdapterLocalBase',
  method: 'mergeChanges',
  parameters: ['actions', 'localChanges', 'disableTriggers']
}); // true —— 本地重载
```
