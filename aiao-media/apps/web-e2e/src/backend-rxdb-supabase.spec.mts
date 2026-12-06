import { expect, test } from '@playwright/test';
import { fork } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fixtureAccount, isolatedDatabase, login } from './capability-fixture.mts';

interface Checkpoint {
  stage: 'restored' | 'paused' | 'pending';
  cursor?: number;
}

async function runNode(input: object, checkpoint: (message: Checkpoint) => Promise<void>) {
  const proc = fork(new URL('../scripts/backend-rxdb-process.mjs', import.meta.url), [], {
    env: { PATH: process.env['PATH'] },
    execArgv: [],
    stdio: ['ignore', 'inherit', 'inherit', 'ipc']
  });
  let interrupted = false;
  let failure: unknown;
  const exit = new Promise<void>((resolve, reject) => {
    proc.once('error', reject);
    proc.once('exit', (code, signal) => {
      if (failure) reject(failure);
      else if (interrupted ? signal === 'SIGKILL' : code === 0) resolve();
      else reject(new Error('后台测试进程退出 ' + (signal ?? code)));
    });
  });
  const timer = setTimeout(() => {
    failure = new Error('后台测试进程超时');
    proc.kill('SIGKILL');
  }, 40_000);
  proc.on('message', (message: Checkpoint) => {
    void checkpoint(message)
      .then(() => {
        if (message.stage === 'pending') {
          interrupted = true;
          proc.kill('SIGKILL');
        } else proc.send('continue');
      })
      .catch(error => {
        failure = error;
        proc.kill('SIGKILL');
      });
  });
  try {
    proc.send(input);
    await exit;
  } finally {
    clearTimeout(timer);
    if (proc.exitCode === null && proc.signalCode === null) proc.kill('SIGKILL');
  }
}

for (const committed of [false, true]) {
  const boundary = committed ? '远端提交后、回执前' : '远端提交前';
  test(`Web 和后台交换草稿，${boundary}中断后保留游标、待推数据及权限边界`, async ({ page }) => {
    const admin = isolatedDatabase();
    const member = await fixtureAccount(admin);
    const local = await mkdtemp(join(tmpdir(), 'aiao-backend-replica-'));
    const webText = 'Web 交给后台的草稿';
    const text = '后台重启后送回 Web 的草稿';
    try {
      await page.goto('/images');
      await page.locator('[contenteditable=true]').fill(webText);
      await expect(page.getByText('输入已保存到本机', { exact: true })).toBeVisible();
      await login(page, member.credentials, false);
      await page.getByRole('button', { name: '我的账号', exact: true }).click();
      await page.getByRole('button', { name: '启用同步', exact: true }).click();
      await page.getByRole('button', { name: '确认并启用同步' }).click();
      const confirmed = page.getByLabel('工作区同步').getByText('同步已确认', { exact: false });
      await expect(confirmed).toBeVisible({ timeout: 25000 });

      const db = isolatedDatabase('AIAO_FIXTURE_ANON');
      const loginResult = await db.auth.signInWithPassword(member.credentials);
      const auth = loginResult.data.session;
      if (!auth?.expires_at) throw new Error('后台普通账号登录失败');
      const workspace = await db
        .from('media_workspaces')
        .select('id')
        .eq('owner_id', member.id)
        .single()
        .throwOnError();
      const record = await db
        .from('media_sync_records')
        .select('id,workspaceId,sourceId,kind,payload,baseRevision,revision,deleted')
        .eq('workspaceId', workspace.data.id)
        .eq('kind', 'draft')
        .single()
        .throwOnError();
      expect(record.data.payload).toContain(webText);
      const logCount = async () =>
        (
          await admin
            .from('rxdb_change')
            .select('id', { count: 'exact', head: true })
            .eq('entityId', record.data.id)
            .throwOnError()
        ).count!;
      const originalCount = await logCount();
      expect(originalCount).toBeGreaterThan(0);
      const options = {
        dbName: 'media-backend',
        workspaceId: workspace.data.id,
        dataRoot: local,
        supabaseUrl: process.env['AIAO_FIXTURE_SUPABASE'],
        supabaseAnonKey: process.env['AIAO_FIXTURE_ANON'],
        auth: { accessToken: auth.access_token, userId: member.id, expiresAt: auth.expires_at * 1000 }
      };
      const input = { committed, options, record: record.data, text, email: member.credentials.email };
      let cursor: number | undefined;
      await runNode({ ...input, phase: 'interrupt' }, async message => {
        expect(message.stage).toBe('pending');
        expect(message.cursor).toBeGreaterThan(0);
        cursor = message.cursor;
      });
      expect(await logCount()).toBe(originalCount + Number(committed));
      const stages: string[] = [];
      await runNode({ ...input, phase: 'recover', cursor }, async message => {
        stages.push(message.stage);
        if (message.stage === 'restored') {
          await admin.from('media_accounts').upsert({ user_id: member.id, disabled: true }).throwOnError();
          return;
        }
        expect(message.stage).toBe('paused');
        expect(await logCount()).toBe(originalCount + Number(committed));
        await admin.from('media_accounts').update({ disabled: false }).eq('user_id', member.id).throwOnError();
        await admin.from('media_admin_memberships').insert({ user_id: member.id, enabled: true }).throwOnError();
      });
      expect(stages).toEqual(['restored', 'paused']);
      expect(await logCount()).toBe(originalCount + 1);
      const latest = await db
        .from('media_sync_records')
        .select('payload,revision')
        .eq('id', record.data.id)
        .single()
        .throwOnError();
      expect(latest.data.revision).toBe(record.data.revision + 1);
      expect(JSON.parse(latest.data.payload).state.document.content[0].content[0].text).toBe(text);
      await page.getByRole('button', { name: '立即同步', exact: true }).click();
      await expect(confirmed).toBeVisible({ timeout: 25000 });
      await page.getByRole('button', { name: '关闭账号窗口' }).click();
      await expect(page.locator('[contenteditable=true]')).toHaveText(text, { timeout: 25000 });
    } finally {
      await rm(local, { recursive: true, force: true });
    }
  });
}
