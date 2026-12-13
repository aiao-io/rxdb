# MINI_PROGRAM_PLATFORM_IDS

```ts
const MINI_PROGRAM_PLATFORM_IDS: readonly ['wechat', 'douyin', 'alipay'];
```

Defined in: [packages/rx-adapter-miniprogram/src/mini-program.interface.ts:52](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L52)

已登记的小程序平台 id。

只有可行性矩阵判定 `supported` 且已实现 host 的平台才会进这张表；
未登记的 id 一律按未知平台拒绝，不回退到微信全局。
