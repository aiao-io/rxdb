import type { DataProblem } from './desktop-data';
import { RETAINED_WORKSPACE_KEY, readDataSelection } from './desktop-data-location';
import { pendingEraseGeneration } from './desktop-erase';
import { type DesktopRestoreHost, recoverPendingRestore, restoreDesktopData } from './desktop-restore';
import { DESKTOP_SCHEMA_VERSION, type SchemaProbe, planSchema } from './schema-version';

interface NativeUpgradeHost extends Omit<DesktopRestoreHost, 'prepare'> {
  probe(active: string | null): Promise<Omit<SchemaProbe, 'missing'>>;
  stage(active: string | null, generation: string): Promise<void>;
  migrate(generation: string, from: number): Promise<void>;
}

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** 安装版在创建桌面会话前完成迁移，只有通过验证的副本才成为活动工作区。 */
export async function prepareNativeUpgrade(host: NativeUpgradeHost): Promise<DataProblem | undefined> {
  try {
    if (pendingEraseGeneration(host.storage) !== null) return;
    if (host.storage.getItem(RETAINED_WORKSPACE_KEY) !== null) return { kind: 'native-workspace-retained' };
    await recoverPendingRestore(host);
    const { active } = readDataSelection(host.storage);
    const plan = planSchema({ ...(await host.probe(active)), missing: [] });
    if (plan.kind !== 'upgrade') return;
    return migrateNativeGeneration(host, active, plan.from);
  } catch (error) {
    return { kind: 'native-unavailable', message: messageOf(error) };
  }
}

async function migrateNativeGeneration(
  host: NativeUpgradeHost,
  active: string | null,
  from: number
): Promise<DataProblem | undefined> {
  try {
    await restoreDesktopData(
      {
        ...host,
        prepare: async generation => {
          await host.stage(active, generation);
          await host.migrate(generation, from);
        }
      },
      active
    );
  } catch (error) {
    return { kind: 'native-upgrade-failed', from, current: DESKTOP_SCHEMA_VERSION, message: messageOf(error) };
  }
  return undefined;
}
