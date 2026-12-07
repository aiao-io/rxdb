# ResolvedReplayOptions

Defined in: [rxio-plugin-replay/src/options.ts:54](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/options.ts#L54)

补齐默认值、校验过的选项。

## Properties

### createRecordingDb \{#createrecordingdb\}

```ts
readonly createRecordingDb: ReplayRecordingDbFactory;
```

Defined in: [rxio-plugin-replay/src/options.ts:55](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/options.ts#L55)

---

### flush \{#flush\}

```ts
readonly flush: object;
```

Defined in: [rxio-plugin-replay/src/options.ts:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/options.ts#L57)

#### intervalMs

```ts
readonly intervalMs: number;
```

#### maxEvents

```ts
readonly maxEvents: number;
```

---

### limits \{#limits\}

```ts
readonly limits: object;
```

Defined in: [rxio-plugin-replay/src/options.ts:56](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/options.ts#L56)

#### sessionBytes

```ts
readonly sessionBytes: number;
```

#### storeBytes

```ts
readonly storeBytes: number;
```

---

### record \{#record\}

```ts
readonly record: RxDBReplayRecordOptions;
```

Defined in: [rxio-plugin-replay/src/options.ts:58](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/options.ts#L58)
