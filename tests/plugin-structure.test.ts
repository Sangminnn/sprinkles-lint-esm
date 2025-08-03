/**
 * Plugin structure and exports test
 */

import { describe, test, expect } from 'vitest';
import plugin from '../dist/index.js';
import { sprinklesRule } from '../dist/rules/sprinkles-lint.js';
import * as configs from '../dist/configs/index.js';
import * as utils from '../dist/utils/index.js';

describe('Plugin Structure', () => {
  test('should have correct plugin exports', () => {
    expect(plugin).toBeDefined();
    expect(plugin.meta).toBeDefined();
    expect(plugin.rules).toBeDefined();
    expect(plugin.configs).toBeDefined();
  });

  test('should have correct meta information', () => {
    expect(plugin.meta.name).toBe('@sprinkles-lint/eslint-plugin');
    expect(plugin.meta.version).toBe('1.0.0');
  });

  test('should export sprinkles rule', () => {
    expect(plugin.rules['use-declared-properties']).toBeDefined();
    expect(typeof plugin.rules['use-declared-properties']).toBe('object');
  });

  test('should have all required configurations', () => {
    expect(plugin.configs.recommended).toBeDefined();
    expect(plugin.configs.strict).toBeDefined();
    expect(plugin.configs.warn).toBeDefined();
  });
});

describe('Rule Structure', () => {
  test('should have correct rule meta', () => {
    expect(sprinklesRule.meta).toBeDefined();
    expect(sprinklesRule.meta.type).toBe('problem');
    expect(sprinklesRule.meta.fixable).toBe('code');
    expect(sprinklesRule.meta.docs).toBeDefined();
    expect(sprinklesRule.meta.schema).toBeDefined();
  });

  test('should have create function', () => {
    expect(sprinklesRule.create).toBeDefined();
    expect(typeof sprinklesRule.create).toBe('function');
  });

  test('should have correct rule messages', () => {
    expect(sprinklesRule.meta.messages).toBeDefined();
    expect(sprinklesRule.meta.messages.useSprinkles).toBeDefined();
    expect(sprinklesRule.meta.messages.removeStyle).toBeDefined();
  });
});

describe('Configurations', () => {
  test('recommended config should have correct structure', () => {
    expect(configs.recommended).toBeDefined();
    expect(configs.recommended.rules).toBeDefined();
    expect(configs.recommended.rules['sprinkles/use-declared-properties']).toBe('error');
  });

  test('strict config should have enhanced options', () => {
    expect(configs.strict).toBeDefined();
    expect(configs.strict.rules).toBeDefined();
    expect(Array.isArray(configs.strict.rules['sprinkles/use-declared-properties'])).toBe(true);
    
    const strictRule = configs.strict.rules['sprinkles/use-declared-properties'];
    expect(strictRule[0]).toBe('error');
    expect(strictRule[1]).toEqual({
      strictMode: true,
      autoFix: true,
    });
  });

  test('warn config should use warning level', () => {
    expect(configs.warn).toBeDefined();
    expect(configs.warn.rules['sprinkles/use-declared-properties']).toBe('warn');
  });
});

describe('Utility Functions', () => {
  test('should export all required utility functions', () => {
    const requiredUtils = [
      'isEmpty',
      'isObject', 
      'isArray',
      'isVariable',
      'hasSelectors',
      'separateProps',
      'createTransformTemplate',
      'checkDefinedValueInSprinkles',
      'findSprinklesCallInArray',
      'checkSeparatedCorrectly'
    ];

    requiredUtils.forEach(utilName => {
      expect(utils[utilName]).toBeDefined();
      expect(typeof utils[utilName]).toBe('function');
    });
  });

  test('isEmpty should work correctly', () => {
    expect(utils.isEmpty({})).toBe(true);
    expect(utils.isEmpty({ a: 1 })).toBe(false);
  });

  test('isObject should work correctly', () => {
    expect(utils.isObject({ type: 'ObjectExpression' })).toBe(true);
    expect(utils.isObject({ type: 'ArrayExpression' })).toBe(false);
    expect(utils.isObject(null)).toBe(false);
  });

  test('isArray should work correctly', () => {
    expect(utils.isArray({ type: 'ArrayExpression' })).toBe(true);
    expect(utils.isArray({ type: 'ObjectExpression' })).toBe(false);
  });
});