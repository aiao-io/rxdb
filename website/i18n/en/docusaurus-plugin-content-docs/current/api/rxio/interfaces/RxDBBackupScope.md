# RxDBBackupScope

Defined in: [rxio/src/backup/backup.interface.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L18)

备份范围声明（AC#14）。

## Remarks

归档只含数据库；`rxio-plugin-storage` 管理的外置文件本体**不在**其中，
调用方必须另行备份，不能据此报告「完整应用备份成功」。

## Properties

### database \{#database\}

```ts
readonly database: "included";
```

Defined in: [rxio/src/backup/backup.interface.ts:20](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L20)

数据库全部持久化状态（用户表、系统表、变更历史、keyring 非秘密元数据）。

---

### externalFiles \{#externalfiles\}

```ts
readonly externalFiles: "excluded";
```

Defined in: [rxio/src/backup/backup.interface.ts:22](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L22)

外置文件内容。
