export interface CodingEnvironmentInfo {
  readonly cwd: string;
  readonly projectPath?: string;
  readonly branch?: string;
  readonly version: string;
  readonly model: string;
  readonly permissionMode: string;
  readonly tools: readonly string[];
}

interface ContextCategory {
  readonly name: string;
  readonly kind: 'used' | 'free' | 'buffer' | 'deferred';
  readonly tokens: number;
}

export interface CodingContextSnapshot {
  readonly model: string;
  readonly used: number;
  readonly limit: number;
  readonly categories: readonly ContextCategory[];
}

const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const label = (v: unknown, max = 128): v is string => typeof v === 'string' && v.length > 0 && v.length <= max;
const count = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;

export function readTurnEnvironment(value: unknown): CodingEnvironmentInfo | undefined {
  if (!record(value)) return;
  const { cwd, projectPath, branch, version, model, permissionMode, tools } = value;
  if (
    !label(cwd, 8192) ||
    !label(version) ||
    !label(model) ||
    !label(permissionMode) ||
    !Array.isArray(tools) ||
    tools.length > 128 ||
    !tools.every((tool: unknown) => label(tool))
  )
    return;
  return {
    cwd,
    version,
    model,
    permissionMode,
    tools,
    ...(label(projectPath, 8192) && { projectPath }),
    ...(label(branch, 1024) && { branch })
  };
}

function isCategory(value: unknown): value is ContextCategory {
  if (!record(value)) return false;
  const { kind, name, tokens } = value;
  return (
    label(name) && count(tokens) && (kind === 'used' || kind === 'free' || kind === 'buffer' || kind === 'deferred')
  );
}

export function readContextSnapshot(value: unknown): CodingContextSnapshot | undefined {
  if (!record(value)) return;
  const { model, used, limit, categories } = value;
  if (
    !label(model) ||
    !count(used) ||
    !count(limit) ||
    limit === 0 ||
    !Array.isArray(categories) ||
    categories.length > 64 ||
    !categories.every(isCategory)
  )
    return;
  return { model, used, limit, categories: categories.map(({ name, kind, tokens }) => ({ name, kind, tokens })) };
}

export function contextPercent(context: CodingContextSnapshot | undefined): number | null {
  if (!context) return null;
  const percent = (context.used / context.limit) * 100;
  return Number(percent.toFixed(percent < 1 ? 1 : 0));
}
