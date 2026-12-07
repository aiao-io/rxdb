# RestoreVersionManifest

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:99](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L99)

版本 manifest：用户比对「我这边是多少」的那两个值。

## Remarks

两项都取自**当前进程**，不从数据里读回来。版本不匹配时，数据里那个值正是不可信的那一个；
把它报出来只会让用户拿两个来源不明的数字互相印证。

## Properties

### codecVersion \{#codecversion\}

```ts
readonly codecVersion: number;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:101](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L101)

当前客户端的 change codec 版本；等于 `RXIO_CHANGE_CODEC_VERSION`

---

### entityResolved \{#entityresolved\}

```ts
readonly entityResolved: boolean;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-precheck.ts:104](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/restore-precheck.ts#L104)

该 ChangeSet 的目标实体在当前客户端解析得到吗
