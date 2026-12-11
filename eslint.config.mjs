import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  globalIgnores([
    ".next/**",
    ".next-e2e/**",
    "out/**",
    "build/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
  ]),
  // Regras de fronteira entre camadas (docs/04-arquitetura.md)
  {
    files: ["src/domain/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/server/*",
                "@/server",
                "@/ui/*",
                "@/ui",
                "@/components/*",
                "@/components",
                "@/app/*",
                "@/app",
                "next/*",
                "next",
                "react",
                "react/*",
                "mongoose",
                "mongoose/*",
              ],
              message:
                "src/domain deve ser puro: sem I/O, sem Next.js, sem React, sem Mongoose e sem imports de server/ui/app.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/ui/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/server/*",
                "@/server",
                "@/app/*",
                "@/app",
                "mongoose",
                "mongoose/*",
              ],
              message:
                "A camada de UI não conhece o banco nem o servidor; receba DTOs por props.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: [
      "src/server/repositories/**/*.{ts,tsx}",
      "src/server/db/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/server/db/models/*",
                "@/server/db/models",
                "**/server/db/models/*",
                "mongoose",
                "mongoose/*",
              ],
              message:
                "Somente src/server/repositories/ pode importar models do Mongoose.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/app/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/server/db/models/*",
                "@/server/db/models",
                "@/server/repositories/*",
                "@/server/repositories",
              ],
              message:
                "Páginas e actions em src/app devem chamar src/server/services/, não repositórios nem models direto.",
            },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;
