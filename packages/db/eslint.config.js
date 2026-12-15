import globals from "globals";
import base from "@repo/eslint-config/base";

export default [
  ...base,

  {
    files: ["src/**/*.ts"],
    languageOptions: {
      globals: globals.node,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "func-style": ["error", "expression"],
      "unicorn/filename-case": ["error", { case: "kebabCase" }],
      camelcase: ["error", { properties: "never" }],
      // un-awaited promises in handlers/services fail silently
      "@typescript-eslint/no-floating-promises": "error",
      "no-restricted-imports": "off",
    },
  },
];
