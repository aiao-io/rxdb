import { expect, test } from '@playwright/test';
import { saveEvidence } from './evidence.js';
import type { ValidationApi } from './page/main.js';

declare const validation: ValidationApi;

/**
 * 2026-12-01 结论：不通过。整段落在 `switchBranch()` 进行中的保存，平台报成功却既不在主干镜像也不在分支上（静默丢失）；
 * 切换完成之后落到主干镜像的写入都被写脏检测发现并修复。按 AC#4 的处置，ADMIN-US-230、ADMIN-US-250 标 Blocked，等平台交付
 * 导入到非激活分支或分支级写保护（缺口 1）。用例按已登记的失败标注：平台修好之后它会以「意外通过」报红，提醒回改结论。
 *
 * V4（ADMIN-US-226 AC#4）：单个标签页里，拉取窗口内在途的保存与故意的直写，凡落到主干镜像的都被写脏检测发现并修复、修改不丢，
 * 其余保存都在发起时所在的分支上；每轮结束主干镜像的工作树为空、头等于云端主干头。数据写进 `v4-dirty-write-detection.json`。
 */
test('V4：拉取窗口内在途的保存与故意直写主干镜像，200 轮都被写脏检测发现并修复，修改不丢（ADMIN-US-226 AC#4）', async ({
  page
}) => {
  test.fail(true, 'V4 不通过（2026-12-01）：切换分支进行中的保存被静默丢失，见验证记录');
  test.setTimeout(900_000);
  await page.goto('/');
  await page.waitForFunction(() => 'validation' in globalThis);
  const result = await page.evaluate(() => validation.runV4({ rounds: 200, records: 500 }));
  const landedOnMain = result.rounds.filter(round => round.saveLandedOnMain).length;
  const lostValues = new Set(result.lost.map(item => item.expected));
  const byPhase: Record<string, { saves: number; lost: number }> = {};
  result.rounds.forEach((round, index) => {
    const key = round.savePhase;
    byPhase[key] ??= { saves: 0, lost: 0 };
    byPhase[key].saves++;
    if (lostValues.has(`保存-${index + 1}`)) byPhase[key].lost++;
  });
  await saveEvidence('v4-dirty-write-detection', {
    ...result,
    summary: {
      rounds: result.rounds.length,
      detected: result.detected,
      inFlightSavesLandedOnMain: landedOnMain,
      inFlightSavesOnBranch: result.rounds.length - landedOnMain,
      lost: result.lost.length,
      byPhase
    }
  });
  expect(result.lost).toEqual([]);
  expect(result.mainEntries).toBe(0);
  expect(result.mainHeadMatches).toBe(true);
  for (const round of result.rounds) {
    expect(round.mainClean, JSON.stringify(round)).toBe(true);
    expect(round.mainHeadMatches, JSON.stringify(round)).toBe(true);
  }
  // 每轮的故意直写都被发现；在途保存两种落点都出现过，否则说明随机时刻没有覆盖到窗口内外
  expect(result.detected).toBeGreaterThanOrEqual(result.rounds.length);
  expect(landedOnMain).toBeGreaterThan(0);
  expect(landedOnMain).toBeLessThan(result.rounds.length);
});
