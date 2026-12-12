/** 登记远程机器的表单提交结构（与 RemoteTargets 的 Registration 同形）。 */
export interface TargetRegistration {
  [field: string]: unknown;
  readonly name: string;
  readonly system: string;
  readonly address: string;
  readonly capabilities: readonly string[];
  readonly authorized: boolean;
}

/** 登记表单的 FormData → 提交结构；空白与校验交给 RemoteTargets.register。 */
export function registrationFromForm(data: FormData): TargetRegistration {
  return {
    name: String(data.get('name')),
    system: String(data.get('system')),
    address: String(data.get('address')),
    capabilities: data.getAll('cap').map(String),
    authorized: data.has('authorized')
  };
}

/** 登记失败的服务端原因 → 界面错误键。 */
export function registrationErrorKey(error: unknown): string {
  const reason = error instanceof Error ? error.message : '';
  const keys: Record<string, string> = {
    address: 'targets.addressError',
    invalid: 'targets.invalid',
    duplicate: 'targets.duplicate'
  };
  return keys[reason] ?? 'targets.saveError';
}
