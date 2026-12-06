/**
 * 工作台的备份页（ADMIN-US-268，`/backup`）：说明云端只保存已推送的版本、未推送的修改只在此设备上，给出导出修改清单的入口（ADMIN-US-234
 * 的导出，同一份格式），以及怎样从云端重建。
 *
 * @remarks
 * 只导出与说明，没有从备份文件恢复（D-29、C13「本机工作台库下线与恢复」）：没有文件选择、恢复结果与清理区。页面不重复提供移除按钮，
 * 移除只有「此设备上的数据」一个入口（含确认框与未保存输入的拦截，ADMIN-US-234），这里给出打开它的入口。原生 DOM，三端路由表把
 * `/backup` 指向协作界面的这一分区，页面只做宿主。
 */
import { button, element } from './elements.js';
import { unpushedExportButton } from './unpushed-exporter.js';

/** 备份页的选项。 */
export interface WorkbenchBackupOptions {
  /** 打开「此设备上的数据」（账号菜单登记的入口）；没有登记时不显示这个入口 */
  readonly openDeviceData: (() => void) | undefined;
  /** 导出失败时交回可读原因 */
  readonly failed: (message: string) => void;
}

/** 页面说明的三件事（AC#1）。 */
const cloudNotes = [
  '云端只保存已推送的版本，不能替代未推送的修改',
  '未推送的修改只在此设备上，导出的清单包含它们。清单是给人看的，不能再导入；换设备或移除此设备上的副本之后，只能凭它人工补回',
  '清单没有加密，含这些修改的内容，请妥善保管；被移出工作台之后，手里的旧文件仍读得到当时的内容'
];

/** 从云端重建的四步。 */
const rebuildSteps = [
  '先导出修改清单',
  '在账号菜单的「此设备上的数据」里移除工作台副本',
  '在说明页点「重新载入」，从云端取回已推送的内容',
  '对照清单，人工补回未推送的修改'
];

/**
 * 备份页（`workbench-backup`）：三件事的说明（`backup-cloud-note`）、导出修改清单（`unpushed-export`，覆盖工作台全部有未推送修改的分支，
 * 离线可导出）与云端重建的步骤（`backup-rebuild-guide`，带「此设备上的数据」的入口 `backup-open-device-data`）。
 *
 * @param options - 「此设备上的数据」的入口与导出失败的回调
 * @returns 页面
 */
export function workbenchBackupPage(options: WorkbenchBackupOptions): HTMLElement {
  const page = element('section', '', 'mx-auto w-full max-w-3xl space-y-4 p-4');
  page.dataset['testid'] = 'workbench-backup';
  page.append(element('h1', '备份', 'text-xl font-semibold'));
  const notes = element('ul', '', 'list-disc space-y-1 ps-5 text-sm');
  notes.dataset['testid'] = 'backup-cloud-note';
  for (const note of cloudNotes) notes.append(element('li', note));
  page.append(notes, unpushedExportButton(options.failed));
  const guide = element('section', '', 'space-y-2 rounded-box border border-base-300 p-3');
  guide.dataset['testid'] = 'backup-rebuild-guide';
  guide.append(element('h2', '怎样从云端重建', 'font-medium'));
  const steps = element('ol', '', 'list-decimal space-y-1 ps-5 text-sm');
  for (const step of rebuildSteps) steps.append(element('li', step));
  guide.append(steps, element('p', '重建只取回已推送的内容；未推送的修改只能凭导出的清单人工补回。', 'text-sm'));
  const open = options.openDeviceData;
  if (open)
    guide.append(
      button('打开此设备上的数据', open, false, {
        tone: 'ghost',
        icon: 'hard-drive',
        testid: 'backup-open-device-data'
      })
    );
  page.append(guide);
  return page;
}
