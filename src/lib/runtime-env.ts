const RUNTIME_ENV_KEY = "__ORANGE_EMBER_RUNTIME_ENV__";

export function setRuntimeEnv(env: Record<string, unknown> | undefined): void {
  (globalThis as Record<string, unknown>)[RUNTIME_ENV_KEY] = env ?? {};
}

export function getRuntimeVar(key: string): string | undefined {
  const env = (globalThis as Record<string, unknown>)[RUNTIME_ENV_KEY] as
    | Record<string, unknown>
    | undefined;
  const value = env?.[key];
  return typeof value === "string" && value.trim() !== "" ? value : undefined;
}
