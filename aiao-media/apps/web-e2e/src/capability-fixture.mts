import { expect, type Page } from '@playwright/test';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { randomBytes, randomUUID } from 'node:crypto';

export function isolatedDatabase(key: 'AIAO_FIXTURE_SERVICE' | 'AIAO_FIXTURE_ANON' = 'AIAO_FIXTURE_SERVICE') {
  const url = process.env['AIAO_FIXTURE_SUPABASE'];
  if (url !== 'http://127.0.0.1:55321') throw new Error('需要隔离 Supabase。');
  return createClient(url, process.env[key]!, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

export async function fixtureAccount(db: SupabaseClient) {
  const credentials = { email: `ability-${randomUUID()}@example.test`, password: randomBytes(24).toString('hex') };
  const user = await db.auth.admin.createUser({ ...credentials, email_confirm: true });
  if (!user.data.user || user.error) throw new Error('无法创建隔离测试用户。');
  return { credentials, id: user.data.user.id };
}

export async function login(page: Page, credentials: { email: string; password: string }, admin: boolean) {
  await page.goto(admin ? '/admin/platforms' : '/images');
  if (!admin) await page.getByRole('button', { name: '登录账号', exact: true }).click();
  await page.getByLabel('邮箱', { exact: true }).fill(credentials.email);
  await page.getByLabel('密码', { exact: true }).fill(credentials.password);
  await page.getByRole('button', { name: admin ? '登录后台' : '登录', exact: true }).click();
  if (admin) {
    await page.waitForURL('**/admin/users');
    await page.goto('/admin/platforms');
  } else {
    await expect(page.getByRole('heading', { name: '已登录', exact: true })).toBeVisible();
    await page.getByRole('button', { name: '关闭账号窗口' }).click();
  }
}
