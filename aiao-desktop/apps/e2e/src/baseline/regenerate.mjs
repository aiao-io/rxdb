/** 运行当前默认组并记录实际输出的检查项。固定提交的历史键另存于 smoke-keys-85b86fb3.json。 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { flattenKeys } from '../harness/keys.mjs';

const parallel = process.argv.includes('--parallel=1') ? ['--parallel=1'] : [];
const smokeUrl = new URL('../smoke.mjs', import.meta.url);
const output = execFileSync(process.execPath, [fileURLToPath(smokeUrl), ...parallel], { encoding: 'utf8' });
const checks = JSON.parse(output.trim());
const keys = flattenKeys(checks).sort();
writeFileSync(new URL('./smoke-keys-current.json', import.meta.url), `${JSON.stringify({ keys }, null, 2)}\n`);
console.log(`baseline updated with ${keys.length} keys`);
