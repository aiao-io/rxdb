export interface GatewayProject {
  readonly id: string;
  readonly name: string;
}

/** 文件夹偏好只存已确认的项目 ID，不存路径、草稿或凭据。 */
export function folderRecents(value: unknown, selected?: string): readonly string[] {
  const ids: unknown[] = [selected, ...(Array.isArray(value) ? value : [])];
  return [...new Set(ids.filter((id): id is string => typeof id === 'string' && /^[a-f\d]{64}$/u.test(id)))].slice(
    0,
    5
  );
}

/** 按最近使用顺序取交集；目录一旦撤出网关白名单，就不再可选。 */
export function groupFolders(projects: readonly GatewayProject[], ids: readonly string[]) {
  const available = new Map(projects.map(folder => [folder.id, folder]));
  const recent = [...new Set(ids)].flatMap(id => available.get(id) ?? []);
  const used = new Set(recent.map(folder => folder.id));
  return { recent, other: projects.filter(folder => !used.has(folder.id)) };
}

export function folderName(path: string): string {
  return path.split(/[\\/]/u).filter(Boolean).at(-1) ?? path;
}
