import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Local throwaway Playwright check scripts (never committed, not app code).
    ".tmp-*",
    // Vendored qpdf WebAssembly runtime; lint our worker, not generated third-party code.
    "public/pdf-security/index.js",
    "public/pdf-security/qpdf.js",
  ]),
]);

export default eslintConfig;
