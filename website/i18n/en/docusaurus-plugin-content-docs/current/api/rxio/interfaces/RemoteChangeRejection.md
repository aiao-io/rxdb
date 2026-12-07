# RemoteChangeRejection

Defined in: [rxio/src/rxio-adapter.ts:75](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L75)

远端拒绝一条本地变更的原因

## Properties

### code \{#code\}

```ts
code: string;
```

Defined in: [rxio/src/rxio-adapter.ts:77](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L77)

数据库 SQLSTATE，例如 `42501`

---

### dependsOn? \{#dependson\}

```ts
dependsOn?:
  | RemoteEntityRef
  | {
  constraint: string;
};
```

Defined in: [rxio/src/rxio-adapter.ts:85](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L85)

`reason = 'dependency'` 时指向父实体；无法定位时给出约束名

---

### entity \{#entity\}

```ts
entity: RemoteEntityRef;
```

Defined in: [rxio/src/rxio-adapter.ts:83](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L83)

被拒的实体

---

### message \{#message\}

```ts
message: string;
```

Defined in: [rxio/src/rxio-adapter.ts:81](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L81)

远端原始消息

---

### reason \{#reason\}

```ts
reason: 'denied' | 'gone' | 'dependency';
```

Defined in: [rxio/src/rxio-adapter.ts:79](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L79)

归类：权限拒绝 / 目标行已不存在 / 依赖的实体不可用
