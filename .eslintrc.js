module.exports = {
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: "module",
  },
  plugins: {
    '@typescript-eslint': require('./node_modules/@typescript-eslint/parser'),
  },
  rules: {
    // Next.js rules (recommended)
    "@typescript-eslint/no-unused-vars": "warn",
    "@typescript-eslint/explicit-function-return-type": "error",
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/no-empty-function": "warn",
    "@typescript-eslint/no-this-alias": "warn",
    "@typescript-eslint/no-parameter-properties": "warn",
    "@typescript-eslint/no-require-import": "error",
    "@typescript-eslint/no-floating-promises": "error",
    "@typescript-eslint/no-magic-numbers": "warn",
    "@typescript-eslint/consistent-type-definitions": ["warn", "parameter"],
    "@typescript-eslint/no-empty-interface": "warn",
    "@typescript-eslint/no-redundant-type-constituents": "error",
    "@typescript-eslint/no-confusing-type-assertions": "error",
    "@typescript-eslint/no-unnecessary-type-arguments": "error",
    "@typescript-eslint/no-non-null-assertion": "error",
    "@typescript-eslint/prefer-nullish-coalescing": "error",
    "@typescript-eslint/prefer-optional-chain": "error",
    "@typescript-eslint/prefer-nullish-coalescing": "error",
    "@typescript-eslint/prefer-nullish-coalescing": "error",
    // eslint-specific rules
    "no-console": "warn",
    "no-var": "error",
    "prefer-const": "error",
    "no-unused-expressions": "warn",
  },
};
