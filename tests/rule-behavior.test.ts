/**
 * ESLint rule behavior tests using RuleTester
 */

import { describe, test } from 'vitest';
import { RuleTester } from 'eslint';
import { sprinklesRule } from '../dist/rules/sprinkles-lint.js';
import { resolve } from 'path';

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
});

const configPath = resolve(process.cwd(), 'tests/test-sprinkles.config.js');

describe('Sprinkles Rule Behavior', () => {
  test('should detect and fix style() calls with sprinkles properties', () => {
    ruleTester.run('use-declared-properties', sprinklesRule, {
      valid: [
        // Valid: using sprinkles
        {
          code: `sprinkles({ color: 'blue-500', padding: 16 })`,
          options: [{ configPath }],
        },
        // Valid: style with non-sprinkles properties
        {
          code: `style({ 
            '&:hover': { opacity: 0.8 },
            transform: 'scale(1.1)'
          })`,
          options: [{ configPath }],
        },
        // Valid: mixed array with proper separation
        {
          code: `style([
            sprinkles({ color: 'blue-500', padding: 16 }),
            { '&:hover': { opacity: 0.8 } }
          ])`,
          options: [{ configPath }],
        },
      ],
      invalid: [
        // Invalid: style with sprinkles properties (object)
        {
          code: `style({ color: '#3b82f6', padding: 16 })`,
          options: [{ configPath }],
          errors: [
            {
              messageId: 'useSprinkles',
              data: { property: 'color, padding' },
            },
          ],
          output: `sprinkles({ color: 'blue-500', padding: 16 })`,
        },
        // Invalid: style with mixed properties
        {
          code: `style({
            color: '#3b82f6',
            padding: 16,
            transform: 'scale(1.1)'
          })`,
          options: [{ configPath }],
          errors: [
            {
              messageId: 'useSprinkles',
              data: { property: 'color, padding' },
            },
          ],
          output: `style([
  sprinkles({
    color: 'blue-500',
    padding: 16
  }),
  {
    transform: 'scale(1.1)'
  }
])`,
        },
        // Invalid: array with only sprinkles call
        {
          code: `style([sprinkles({ color: 'blue-500' })])`,
          options: [{ configPath }],
          errors: [
            {
              messageId: 'removeStyle',
            },
          ],
          output: `sprinkles({ color: 'blue-500' })`,
        },
      ],
    });
  });

  test('should handle recipe() calls correctly', () => {
    ruleTester.run('use-declared-properties-recipe', sprinklesRule, {
      valid: [
        // Valid: recipe with proper separation
        {
          code: `recipe({
            base: [
              sprinkles({ padding: 16, color: 'blue-500' }),
              { '&:hover': { opacity: 0.8 } }
            ]
          })`,
          options: [{ configPath }],
        },
      ],
      invalid: [
        // Invalid: recipe with style that should use sprinkles
        {
          code: `recipe({
            base: {
              padding: 16,
              color: '#3b82f6',
              '&:hover': { opacity: 0.8 }
            }
          })`,
          options: [{ configPath }],
          errors: [
            {
              messageId: 'useSprinkles',
            },
          ],
        },
      ],
    });
  });

  test('should handle edge cases correctly', () => {
    ruleTester.run('use-declared-properties-edge-cases', sprinklesRule, {
      valid: [
        // Valid: no changes needed for variables
        {
          code: `style({ color: dynamicColor, padding: dynamicPadding })`,
          options: [{ configPath }],
        },
        // Valid: complex selectors
        {
          code: `style({
            '&::before': { content: '""' },
            '@media (min-width: 768px)': { display: 'block' }
          })`,
          options: [{ configPath }],
        },
      ],
      invalid: [
        // Invalid: array without sprinkles that should have sprinkles
        {
          code: `style([
            { color: '#3b82f6', padding: 16 },
            { '&:hover': { opacity: 0.8 } }
          ])`,
          options: [{ configPath }],
          errors: [
            {
              messageId: 'useSprinkles',
            },
          ],
        },
      ],
    });
  });

  test('should validate configuration requirements', () => {
    ruleTester.run('use-declared-properties-config', sprinklesRule, {
      valid: [],
      invalid: [
        // Invalid: missing configPath
        {
          code: `style({ color: '#3b82f6' })`,
          options: [{}],
          errors: [
            {
              message: 'configPath is required for @sprinkles-lint/eslint-plugin',
            },
          ],
        },
      ],
    });
  });
});