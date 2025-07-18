export const idle = Symbol("idle");
export const pending = Symbol("pending");

export class MutationError extends Error {
  cause: unknown;
  
  constructor(message?: string, options?: { cause?: unknown }) {
    super(message);
    this.cause = options?.cause;
  }
  
  static from(error: unknown): MutationError {
    if (error instanceof MutationError) return error;
    return new MutationError(error instanceof Error ? error.message : String(error), { cause: error });
  }
}

export class BaseError extends Error {}

export type Config = {
  chains: Record<string, unknown>;
  wallets?: unknown[];
  ssr?: boolean;
};

export type ChainId = string;

export class Query {
  instructions: unknown[] = [];
}

export function defineConfig(config: Config): Config {
  return config;
}
