/**
 * Comprehensive transformation test cases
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

describe('Code Transformation Cases', () => {
  test('should transform simple style objects', () => {
    ruleTester.run('simple-transformations', sprinklesRule, {
      valid: [],
      invalid: [
        // Basic color transformation
        {
          code: `const styles = style({ color: '#3b82f6' })`,
          options: [{ configPath }],
          errors: [{ messageId: 'useSprinkles' }],
          output: `const styles = sprinkles({ color: 'blue-500' })`,
        },
        // Multiple properties
        {
          code: `const buttonStyle = style({
            color: '#3b82f6',
            backgroundColor: '#ef4444',
            padding: 16,
            fontSize: 14
          })`,
          options: [{ configPath }],
          errors: [{ messageId: 'useSprinkles' }],
          output: `const buttonStyle = sprinkles({
    color: 'blue-500',
    backgroundColor: 'red-500',
    padding: 16,
    fontSize: 14
  })`,
        },
      ],
    });
  });

  test('should handle mixed properties correctly', () => {
    ruleTester.run('mixed-properties', sprinklesRule, {
      valid: [],
      invalid: [
        // Mixed sprinkles and custom CSS
        {
          code: `const mixedStyle = style({
            color: '#3b82f6',
            padding: 16,
            transform: 'rotate(45deg)',
            '&:hover': { opacity: 0.8 }
          })`,
          options: [{ configPath }],
          errors: [{ messageId: 'useSprinkles' }],
          output: `const mixedStyle = style([
  sprinkles({
    color: 'blue-500',
    padding: 16
  }),
  {
    transform: 'rotate(45deg)',
    '&:hover': { opacity: 0.8 }
  }
])`,
        },
      ],
    });
  });

  test('should handle array styles correctly', () => {
    ruleTester.run('array-styles', sprinklesRule, {
      valid: [],
      invalid: [
        // Array with object that should use sprinkles
        {
          code: `const arrayStyle = style([
            { color: '#3b82f6', padding: 16 },
            { '&:hover': { transform: 'scale(1.1)' } }
          ])`,
          options: [{ configPath }],
          errors: [{ messageId: 'useSprinkles' }],
          output: `const arrayStyle = style([
  sprinkles({
    color: 'blue-500',
    padding: 16
  }),
  { '&:hover': { transform: 'scale(1.1)' } }
])`,
        },
        // Remove unnecessary style wrapper
        {
          code: `const simpleStyle = style([sprinkles({ color: 'blue-500' })])`,
          options: [{ configPath }],
          errors: [{ messageId: 'removeStyle' }],
          output: `const simpleStyle = sprinkles({ color: 'blue-500' })`,
        },
      ],
    });
  });

  test('should handle recipe transformations', () => {
    ruleTester.run('recipe-transformations', sprinklesRule, {
      valid: [],
      invalid: [
        // Recipe base with sprinkles properties
        {
          code: `const buttonRecipe = recipe({
            base: {
              padding: 16,
              fontSize: 14,
              borderStyle: 'solid'
            }
          })`,
          options: [{ configPath }],
          errors: [{ messageId: 'useSprinkles' }],
          output: `const buttonRecipe = recipe({
            base: [
  sprinkles({
    padding: 16,
    fontSize: 14
  }),
  {
    borderStyle: 'solid'
  }
]
          })`,
        },
        // Recipe with style call
        {
          code: `const complexRecipe = recipe({
            base: style({
              color: '#3b82f6',
              padding: 16,
              '&:focus': { outline: 'none' }
            })
          })`,
          options: [{ configPath }],
          errors: [{ messageId: 'useSprinkles' }],
          output: `const complexRecipe = recipe({
            base: style([
  sprinkles({
    color: 'blue-500',
    padding: 16
  }),
  {
    '&:focus': { outline: 'none' }
  }
])
          })`,
        },
      ],
    });
  });

  test('should handle complex real-world scenarios', () => {
    ruleTester.run('real-world-scenarios', sprinklesRule, {
      valid: [
        // Already properly separated
        {
          code: `const cardStyle = style([
            sprinkles({
              padding: 24,
              backgroundColor: 'white',
              borderRadius: 8
            }),
            {
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              '&:hover': {
                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
              }
            }
          ])`,
          options: [{ configPath }],
        },
      ],
      invalid: [
        // Real-world button component
        {
          code: `const buttonStyle = style({
            padding: 16,
            fontSize: 14,
            fontWeight: 600,
            backgroundColor: '#3b82f6',
            color: '#ffffff',
            borderRadius: 8,
            border: 'none',
            cursor: 'pointer',
            '&:hover': {
              backgroundColor: '#2563eb'
            },
            '&:disabled': {
              opacity: 0.5,
              cursor: 'not-allowed'
            }
          })`,
          options: [{ configPath }],
          errors: [{ messageId: 'useSprinkles' }],
          output: `const buttonStyle = style([
  sprinkles({
    padding: 16,
    fontSize: 14,
    fontWeight: 600,
    backgroundColor: 'blue-500',
    color: 'white',
    borderRadius: 8
  }),
  {
    border: 'none',
    cursor: 'pointer',
    '&:hover': {
      backgroundColor: '#2563eb'
    },
    '&:disabled': {
      opacity: 0.5,
      cursor: 'not-allowed'
    }
  }
])`,
        },
        // Card component with layout
        {
          code: `const cardStyle = style({
            backgroundColor: '#ffffff',
            padding: 24,
            borderRadius: 12,
            margin: 16,
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
            }
          })`,
          options: [{ configPath }],
          errors: [{ messageId: 'useSprinkles' }],
          output: `const cardStyle = style([
  sprinkles({
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 12,
    margin: 16
  }),
  {
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
    }
  }
])`,
        },
      ],
    });
  });

  test('should handle edge cases and error conditions', () => {
    ruleTester.run('edge-cases', sprinklesRule, {
      valid: [
        // Variables should not be transformed
        {
          code: `const dynamicStyle = style({
            color: isDarkMode ? darkColor : lightColor,
            padding: getPadding(),
            margin: SPACING.medium
          })`,
          options: [{ configPath }],
        },
        // Computed properties
        {
          code: `const computedStyle = style({
            [dynamicProperty]: 'value',
            ...conditionalStyles
          })`,
          options: [{ configPath }],
        },
      ],
      invalid: [
        // Partial transformation with variables
        {
          code: `const mixedStyle = style({
            color: '#3b82f6',
            padding: dynamicPadding,
            fontSize: 14,
            transform: 'scale(1.1)'
          })`,
          options: [{ configPath }],
          errors: [{ messageId: 'useSprinkles' }],
          output: `const mixedStyle = style([
  sprinkles({
    color: 'blue-500',
    fontSize: 14
  }),
  {
    padding: dynamicPadding,
    transform: 'scale(1.1)'
  }
])`,
        },
      ],
    });
  });
});