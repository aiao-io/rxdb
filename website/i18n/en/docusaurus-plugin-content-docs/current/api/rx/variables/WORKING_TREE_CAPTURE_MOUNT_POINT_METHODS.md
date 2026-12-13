# WORKING_TREE_CAPTURE_MOUNT_POINT_METHODS

```ts
const WORKING_TREE_CAPTURE_MOUNT_POINT_METHODS: readonly (keyof RawWritePrimitives)[];
```

Defined in: [packages/rx/src/capture/capture-mount-points.ts:130](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/capture/capture-mount-points.ts#L130)

被挂载的写原语名，按契约 §1 的表格顺序。

## Remarks

`Object.keys()` 丢掉键的字面量类型，这里断言回去——键的穷尽性由
MOUNT\_POINTS\_BY\_PRIMITIVE 的 `Record` 标注保证，本行只是把它读出来。

安装与卸载共用这一份：少一个名字就是一个永久敞口，而它现在与注册表同源。
