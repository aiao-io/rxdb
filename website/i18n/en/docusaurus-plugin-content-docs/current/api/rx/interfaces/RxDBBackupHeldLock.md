# RxDBBackupHeldLock

Defined in: [rx/src/backup/backup-lock.ts:2](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/backup/backup-lock.ts#L2)

已获得的 Web Lock。

## Methods

### release() \{#release\}

```ts
release(): Promise<void>;
```

Defined in: [rx/src/backup/backup-lock.ts:10](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/backup/backup-lock.ts#L10)

释放锁，幂等。

#### Returns

`Promise`&lt;`void`&gt;

#### Remarks

返回的 promise 在锁管理器真正放掉锁之后才 resolve：同步放行只是让回调的 promise settle，
锁本身要晚一拍才归还，紧接着的 `tryAcquire` 会把自己刚放掉的锁误判成被别人占着。
