import { startArtifactServer } from '../fixtures/artifact-server.mjs';
import { previousBuildSource } from '../fixtures/previous-build.mjs';
import { openSqliteShell } from '../fixtures/sqlite-shell.mjs';
import { schemaVersionOf } from '../harness/database.mjs';
import { createHelpers } from '../harness/helpers.mjs';
import { readUserData, userDataIntact, writeUserData } from '../harness/user-data.mjs';
import { readUserFile } from '../harness/user-file.mjs';

const FILE_NAME = 'upgrade-user.txt';
const FILE_BODY = 'Aiao Desktop 升级文件正文';

const TABLES = `SELECT "name" FROM sqlite_master WHERE "type" = 'table' ORDER BY "name"`;
const RECORD = `SELECT "value" FROM "desktop$system_preference" WHERE "key" = 'schema:desktop'`;

/** 等阻断界面（`components/data-problem.html`）出现并读出标题；等不到返回空串。 */
async function problemTitle(page, timeout = 10_000) {
  const shown = await page
    .locator('[data-data-problem]')
    .waitFor({ state: 'visible', timeout })
    .then(
      () => true,
      () => false
    );
  return shown ? ((await page.locator('[data-dp-title]').textContent()) ?? '').trim() : '';
}

/**
 * 真实的上一版产物升级到当前构建（ADESK-US-106 AC#1）：同一个来源先托管「升级起点」的产物建库、写数据，
 * 再切到当前产物打开。起点登记在故事的「升级起点」表里；产物用环境变量 `AIAO_DESKTOP_PREVIOUS_DIST` 指向
 * （在起点提交上跑一次 `pnpm nx run aiao-desktop-web:build`，把 `dist/aiao-desktop/apps/web/browser` 留下来）。
 *
 * 也可用 `AIAO_DESKTOP_PREVIOUS_URL` 指向固定生产部署：先通过真实网络加载旧构建建库，
 * 再在相同 HTTPS 来源下拦截为当前正式构建；不发布、不修改线上资源。
 *
 * 升级之后还核对三件事（ADESK-US-132 AC14 的旧库升级口径）：再开一次桌面，它自己的结构探测不报缺表缺列
 * （新实体的表由连接补建，例如 i18n 四表）；切回起点产物，降级保护拒绝打开、不写库（回滚目标的边界不变）；
 * 再切回当前产物，数据完整。所以起点必须是具备降级保护的构建（B0 `6859fe56` 及之后）。
 *
 * 默认不随全量冒烟运行：起点产物不在仓库里，CI 里没有。`upgrade-legacy` 用夹具改库模拟同一个状态
 * （此前发布的构建建的库只是少了版本记录），这一组是拿真产物再对照一次。
 */
export const upgradePrevious = {
  name: 'upgrade-previous',
  default: false,
  description:
    '真实的上一版产物建库 → 同一来源切到当前产物打开（需要 AIAO_DESKTOP_PREVIOUS_DIST 或 AIAO_DESKTOP_PREVIOUS_URL）',
  keys: [
    'upgradePrevious.previousBuildHasOlderSchema',
    'upgradePrevious.originStaysTheSame',
    'upgradePrevious.dataSurvivesUpgrade',
    'upgradePrevious.fileBodySurvivesUpgrade',
    'upgradePrevious.versionRecordWritten',
    'upgradePrevious.invalidTrashMetadataRejected',
    'upgradePrevious.tablesOnlyAdded',
    'upgradePrevious.reopenFindsNoMissingTables',
    'upgradePrevious.previousBuildRefusesUpgradedData',
    'upgradePrevious.upgradedDataNotWrittenByPrevious',
    'upgradePrevious.dataIntactAfterReturning'
  ],
  async run(session) {
    const previous = previousBuildSource(process.env);
    const current = session.distRoot;
    const server = await startArtifactServer({ root: previous.dist ?? current });
    const origin = previous.url ?? server.origin;
    const context = await session.browser.newContext({
      viewport: { width: 1440, height: 900 },
      serviceWorkers: 'block'
    });
    context.on('page', page => page.on('pageerror', error => session.errors.push(error.message)));
    await context.route(
      url => url.origin !== origin,
      route => route.abort()
    );
    /* 线上起点：同一来源的请求改由本地服务器回当前产物；撤掉这条拦截，同一来源就回到线上的起点产物。 */
    const sameOrigin = url => url.origin === origin;
    const toLocal = async route => {
      const request = new URL(route.request().url());
      const response = await route.fetch({ url: `${server.origin}${request.pathname}${request.search}` });
      await route.fulfill({ response });
    };
    const serveCurrent = async () => {
      if (previous.url) await context.route(sameOrigin, toLocal);
      else server.switchTo(current);
    };
    const servePrevious = async () => {
      if (previous.url) await context.unroute(sameOrigin, toLocal);
      else server.switchTo(previous.dist);
    };
    const query = async (distRoot, statements) => {
      const shell = await openSqliteShell(context, { origin, distRoot });
      try {
        const results = [];
        for (const sql of statements) results.push(await shell.rows(sql));
        return results;
      } finally {
        await shell.close();
      }
    };
    try {
      let page = await context.newPage();
      await page.goto(`${origin}/?boot=0`, { waitUntil: 'domcontentloaded' });
      let helpers = createHelpers(page);
      await helpers.win('finder').waitFor();
      await writeUserData(page, helpers);
      await page.locator('#dock .di[data-app="finder"]').click();
      const finder = helpers.win('finder').last();
      await finder.locator('[data-place="Desktop"]').click();
      await finder.locator('input[type="file"]').setInputFiles({
        name: FILE_NAME,
        mimeType: 'text/plain',
        buffer: Buffer.from(FILE_BODY)
      });
      const fileBody = await readUserFile(page, helpers, FILE_NAME);
      await page.close();
      if (previous.url) await serveCurrent();
      const [recordBefore, tablesBefore] = await query(previous.dist ?? current, [RECORD, TABLES]);

      if (!previous.url) await serveCurrent();
      page = await context.newPage();
      await page.goto(`${origin}/?boot=0`, { waitUntil: 'domcontentloaded' });
      helpers = createHelpers(page);
      await helpers.win('finder').waitFor();
      const kept = await readUserData(page, helpers);
      const upgradedBody = await readUserFile(page, helpers, FILE_NAME);
      await page.close();
      const after = await openSqliteShell(context, { origin, distRoot: current });
      const recordAfter = await after.rows(RECORD);
      const tablesAfter = await after.rows(TABLES);
      const columns = await after.rows('PRAGMA table_info("desktop$desktop_file")');
      const invalidTrashMetadataRejected =
        columns.some(row => row[1] === 'original_path') &&
        (await after
          .execute('UPDATE "desktop$desktop_file" SET "original_path" = ? WHERE "name" = ?', [
            'broken-json',
            FILE_NAME
          ])
          .then(
            () => false,
            () => true
          ));
      await after.close();
      const namesBefore = tablesBefore.map(row => String(row[0]));
      const namesAfter = tablesAfter.map(row => String(row[0]));
      const added = namesAfter.filter(name => !namesBefore.includes(name));
      console.error(`upgrade-previous：升级补建的表 ${added.length} 张：${added.join('、') || '无'}`);

      /* 再开一次：版本记录已是当前，桌面自己的结构探测若发现缺表缺列会按损坏拦下，正常进桌面说明连接补齐了新实体的表。 */
      page = await context.newPage();
      await page.goto(`${origin}/?boot=0`, { waitUntil: 'domcontentloaded' });
      helpers = createHelpers(page);
      const reopened = await helpers
        .win('finder')
        .waitFor({ timeout: 20_000 })
        .then(
          () => true,
          () => false
        );
      const reopenFindsNoMissingTables = reopened && (await page.locator('[data-data-problem]').count()) === 0;
      await page.close();

      /* 切回起点产物：库的 schema 已高于它，降级保护拒绝打开并提示更新，不写库。 */
      const recordUpgraded = await query(current, [RECORD]);
      await servePrevious();
      page = await context.newPage();
      await page.goto(`${origin}/?boot=0`, { waitUntil: 'domcontentloaded' });
      const previousBuildRefusesUpgradedData = (await problemTitle(page)).includes('needs to be updated');
      await page.close();
      await serveCurrent();
      const recordAfterPrevious = await query(current, [RECORD]);

      /* 再切回当前产物：数据完整。 */
      page = await context.newPage();
      await page.goto(`${origin}/?boot=0`, { waitUntil: 'domcontentloaded' });
      helpers = createHelpers(page);
      await helpers.win('finder').waitFor();
      const returned = await readUserData(page, helpers);
      const returnedBody = await readUserFile(page, helpers, FILE_NAME);
      await page.close();

      return {
        upgradePrevious: {
          invalidTrashMetadataRejected,
          previousBuildHasOlderSchema:
            recordBefore.length === 0 ||
            (recordBefore.length === 1 && JSON.parse(recordBefore[0][0]).version < schemaVersionOf(current)),
          originStaysTheSame: new URL(page.url()).origin === origin,
          dataSurvivesUpgrade: userDataIntact(kept),
          fileBodySurvivesUpgrade: fileBody === FILE_BODY && upgradedBody === fileBody,
          versionRecordWritten:
            recordAfter.length === 1 && JSON.parse(recordAfter[0][0]).version === schemaVersionOf(current),
          tablesOnlyAdded: namesBefore.every(name => namesAfter.includes(name)),
          reopenFindsNoMissingTables,
          previousBuildRefusesUpgradedData,
          upgradedDataNotWrittenByPrevious: JSON.stringify(recordAfterPrevious) === JSON.stringify(recordUpgraded),
          dataIntactAfterReturning: userDataIntact(returned) && returnedBody === fileBody
        }
      };
    } finally {
      await context.close();
      server.close();
    }
  }
};
