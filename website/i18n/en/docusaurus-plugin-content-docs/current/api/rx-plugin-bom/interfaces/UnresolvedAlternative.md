# UnresolvedAlternative

Defined in: [rx-plugin-bom/src/resolve/resolution.ts:80](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/resolution.ts#L80)

备选选择不唯一时的候选（调用方裁决，不擅自挑）。

## Properties

### candidates \{#candidates\}

```ts
candidates: object[];
```

Defined in: [rx-plugin-bom/src/resolve/resolution.ts:85](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/resolution.ts#L85)

#### alternativeNo

```ts
alternativeNo: number;
```

#### childItemId?

```ts
childItemId?: string;
```

#### headerId

```ts
headerId: string;
```

#### lotCodes?

```ts
lotCodes?: string[] | null;
```

#### occurrenceId?

```ts
occurrenceId?: string;
```

#### unitFrom?

```ts
unitFrom?: number | null;
```

#### unitTo?

```ts
unitTo?: number | null;
```

---

### lineId? \{#lineid\}

```ts
lineId?: string;
```

Defined in: [rx-plugin-bom/src/resolve/resolution.ts:84](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/resolution.ts#L84)

---

### parentItemId \{#parentitemid\}

```ts
parentItemId: string;
```

Defined in: [rx-plugin-bom/src/resolve/resolution.ts:81](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/resolution.ts#L81)

---

### parentRevisionId \{#parentrevisionid\}

```ts
parentRevisionId: string;
```

Defined in: [rx-plugin-bom/src/resolve/resolution.ts:82](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/resolution.ts#L82)

---

### reason? \{#reason\}

```ts
reason?: "unit" | "lot";
```

Defined in: [rx-plugin-bom/src/resolve/resolution.ts:83](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/resolution.ts#L83)
