/**
 * @sprinkles-lint/eslint-plugin
 * Modern ESM ESLint plugin for vanilla-extract sprinkles
 */

import type { ESLint } from 'eslint';
import { sprinklesRule } from './rules/sprinkles-lint.js';
import configs from './configs/index.js';

// Plugin metadata
export const meta = {
  name: '@sprinkles-lint/eslint-plugin',
  version: '1.0.0',
} as const;

// Plugin rules
export const rules = {
  'use-declared-properties': sprinklesRule,
} as const;

// Plugin configurations
export { configs };

// Default plugin export
const plugin: ESLint.Plugin = {
  meta,
  rules,
  configs,
};

export default plugin;