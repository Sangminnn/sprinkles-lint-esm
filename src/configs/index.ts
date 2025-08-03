/**
 * ESLint configurations for @sprinkles-lint/eslint-plugin
 */

import type { Linter } from 'eslint';

export interface SprinklesConfig extends Linter.Config {
  rules: {
    'sprinkles/use-declared-properties': 'error' | 'warn' | ['error' | 'warn', any];
  };
}

// Recommended configuration (plugin will be added dynamically)
export const recommended: SprinklesConfig = {
  rules: {
    'sprinkles/use-declared-properties': 'error',
  },
};

// Strict configuration with enhanced rules
export const strict: SprinklesConfig = {
  rules: {
    'sprinkles/use-declared-properties': [
      'error',
      {
        strictMode: true,
        autoFix: true,
      }
    ],
  },
};

// Recommended with warnings instead of errors
export const warn: SprinklesConfig = {
  rules: {
    'sprinkles/use-declared-properties': 'warn',
  },
};

// All configurations
const configs = {
  recommended,
  strict,
  warn,
} as const;

export default configs;