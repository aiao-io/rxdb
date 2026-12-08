export function codingChoices(env: NodeJS.ProcessEnv): {
  models: readonly string[] | undefined;
  efforts: readonly string[];
};

export function modelOptions(env: NodeJS.ProcessEnv): Promise<{
  apiKey?: string;
  authToken?: string;
  baseUrl?: string;
  pairingCode?: string;
}>;
