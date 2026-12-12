import { localEnvironment } from '../../../../scripts/supabase/supabase-local.mjs';

export async function backendLocalTestEnvironment() {
  const url = process.env['AIAO_FIXTURE_SUPABASE'];
  if (url === undefined) return localEnvironment();
  const anon = process.env['AIAO_FIXTURE_ANON'];
  const service = process.env['AIAO_FIXTURE_SERVICE'];
  if (url !== 'http://127.0.0.1:55321' || !anon || !service) throw new Error('后台验收需要隔离 Supabase');
  return { url, env: { ANON_KEY: anon, SERVICE_ROLE_KEY: service } };
}
