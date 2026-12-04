# DevToolsOpfsEntry

```ts
type DevToolsOpfsEntry =
  | {
      entries: readonly DevToolsOpfsEntry[];
      kind: 'directory';
      name: string;
      path: string;
    }
  | {
      kind: 'file';
      lastModified: number;
      name: string;
      path: string;
      size: number;
    };
```

Defined in: [browser/opfs-files-provider.ts:36](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/browser/opfs-files-provider.ts#L36)

一条目录项；`entries` 只在目录上出现。
