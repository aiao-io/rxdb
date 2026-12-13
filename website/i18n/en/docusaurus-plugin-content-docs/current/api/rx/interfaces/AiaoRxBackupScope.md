# AiaoRxBackupScope

Defined in: [packages/rx/src/backup/backup.interface.ts:21](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L21)

备份范围声明（AC#14）。

## Remarks

归档只含数据库；`rx-plugin-storage` 管理的外置文件本体**不在**其中，
调用方必须另行备份，不能据此报告「完整应用备份成功」。

## Properties

### database \{#database\}

```ts
readonly database: "included";
```

Defined in: [packages/rx/src/backup/backup.interface.ts:23](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L23)

数据库全部持久化状态（用户表、系统表、变更历史、keyring 非秘密元数据）。

---

### externalFiles \{#externalfiles\}

```ts
readonly externalFiles: "excluded";
```

Defined in: [packages/rx/src/backup/backup.interface.ts:25](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L25)

外置文件内容。
