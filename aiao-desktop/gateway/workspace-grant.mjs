const deny = message => ({ behavior: 'deny', message });

/** 授权限定操作、文件名和已确认的参数，各工具单独消费。 */
export function workspaceGrant(scope, permitted, fields, signal, rules) {
  let grant;
  async function authorize(input, confirm) {
    if (!permitted(input)) return deny('Gateway workspace policy denied the file name or content size');
    const proposed = fields(input);
    if (signal.aborted) return deny('Operation cancelled');
    const decision =
      rules.has(`${scope}:${proposed.name}`) ? { action: 'allow', ...proposed } : await confirm(proposed);
    if (signal.aborted || decision?.action !== 'allow') {
      const reason = decision?.action === 'deny' && typeof decision.reason === 'string' && decision.reason.trim();
      return deny(reason ? reason.slice(0, 512) : 'Operation declined');
    }
    if (!permitted(decision)) return deny('Gateway workspace policy denied the file name or content size');
    grant = fields(decision);
    if (decision.remember === true) rules.add(`${scope}:${grant.name}`);
    return { behavior: 'allow', updatedInput: grant };
  }
  function consume(input) {
    if (!permitted(input) || !grant || grant.name !== input.name || grant.content !== input.content || signal.aborted)
      throw new Error('Gateway requires a matching approval');
    grant = undefined;
  }
  return { authorize, consume };
}
