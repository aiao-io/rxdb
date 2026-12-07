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

Defined in: [browser/opfs-files-provider.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/browser/opfs-files-provider.ts#L36)

一条目录项；`entries` 只在目录上出现。
