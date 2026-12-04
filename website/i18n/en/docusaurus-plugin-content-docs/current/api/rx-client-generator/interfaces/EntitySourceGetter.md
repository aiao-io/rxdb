# EntitySourceGetter

Defined in: [core/RxDBClientGenerator.ts:62](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/core/RxDBClientGenerator.ts#L62)

从实体源码保留到生成运行时与声明文件的只读 getter。

## Properties

### docs \{#docs\}

```ts
readonly docs: string[];
```

Defined in: [core/RxDBClientGenerator.ts:70](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/core/RxDBClientGenerator.ts#L70)

追加到 getter 声明上的 TSDoc 行。

---

### name \{#name\}

```ts
readonly name: string;
```

Defined in: [core/RxDBClientGenerator.ts:64](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/core/RxDBClientGenerator.ts#L64)

生成到实体上的 getter 名称。

---

### returnType \{#returntype\}

```ts
readonly returnType: string;
```

Defined in: [core/RxDBClientGenerator.ts:66](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/core/RxDBClientGenerator.ts#L66)

getter 的 TypeScript 返回类型文本。

---

### runtime \{#runtime\}

```ts
readonly runtime: string;
```

Defined in: [core/RxDBClientGenerator.ts:68](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/core/RxDBClientGenerator.ts#L68)

getter 运行时实现的 JavaScript 表达式文本。
