// Tipos de scripts/tokens/dtcg.mjs para las pruebas en TypeScript.
export type TokenTree = Record<string, unknown>;
export type ThemeManifest = {
  schemaVersion: string;
  id: string;
  name: string;
  version: string;
  compatibleCore: string;
  modes: string[];
  defaultMode: string;
  tokenSources: Record<string, string>;
};
export type Contract = {
  coreVersion: string;
  schemas: { tokens: object; theme: object };
  files: { core: TokenTree; sys: TokenTree };
  themes: { folder: string; manifest: ThemeManifest; modes: Record<string, TokenTree | null> }[];
};
export declare const loadContract: (root: string) => Contract;
export declare const validateContract: (contract: Contract) => string[];
export declare const flatten: (
  tree: TokenTree,
) => { path: string[]; token: { $type: string; $value: unknown } }[];
export declare const satisfies: (version: string, range: string) => boolean;
