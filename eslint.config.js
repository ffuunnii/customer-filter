// @ts-check
const eslint = require("@eslint/js");
const tseslint = require("typescript-eslint");
const angular = require("angular-eslint");

module.exports = tseslint.config(
  // 1. Base ESLint recommended rules (apply globally)
  eslint.configs.recommended,

  // 2. Configuration for TypeScript files (*.ts)
  {
    files: ["**/*.ts"],
    // Apply TS and Angular TS recommended configs *only* here
    extends: [
      ...tseslint.configs.recommended,
      ...tseslint.configs.stylistic, // Optional stylistic rules
      ...angular.configs.tsRecommended,
    ],
    // Specify the processor for inline templates in TS files
    processor: angular.processInlineTemplates,
    // Define TS language options (parser)
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        project: true, // Assumes tsconfig.json is in the root
      },
    },
    // Add specific rule overrides for TS files
    rules: {
      "@angular-eslint/directive-selector": [
        "error",
        { type: "attribute", prefix: "app", style: "camelCase" },
      ],
      "@angular-eslint/component-selector": [
        "error",
        { type: "element", prefix: "app", style: "kebab-case" },
      ],
      // Add other TS rule overrides here if needed
    },
  },

  // 3. Configuration for HTML template files (*.html)
  {
    files: ["**/*.html"],
    // Apply Angular recommended template configs *only* here
    extends: [
      ...angular.configs.templateRecommended,
      ...angular.configs.templateAccessibility,
    ],
    // Define HTML language options (parser)
     languageOptions: {
       parser: angular.templateParser,
     },
    // Add specific HTML rule overrides here if needed
    rules: {},
  }
);