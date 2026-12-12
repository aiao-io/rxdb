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

Defined in: [rx-devtools/src/browser/opfs-files-provider.ts:36](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/browser/opfs-files-provider.ts#L36)

一条目录项；`entries` 只在目录上出现。
