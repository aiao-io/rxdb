export function modelOptions(env: NodeJS.ProcessEnv): Promise<{
  apiKey?: string;
  authToken?: string;
  baseUrl?: string;
}>;
