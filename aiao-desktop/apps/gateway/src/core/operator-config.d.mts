export function codingChoices(env: NodeJS.ProcessEnv): { models: readonly string[]; efforts: readonly string[] };

export function modelOptions(env: NodeJS.ProcessEnv): Promise<{
  apiKey?: string;
  authToken?: string;
  baseUrl?: string;
}>;
