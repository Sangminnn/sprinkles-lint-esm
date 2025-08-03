/**
 * Type definitions for @sprinkles-lint/eslint-plugin
 */

import type { Rule } from 'eslint';

// ESLint rule context type
export type RuleContext = Rule.RuleContext;

// Sprinkles configuration types
export interface SprinklesConfig {
  properties: SprinklesProperties;
  shorthands?: string[];
}

export interface SprinklesProperties {
  [property: string]: string[] | number[] | Record<string, string>;
}

// Rule options interface
export interface SprinklesRuleOptions {
  configPath: string;
  severity?: 'error' | 'warn';
  autoFix?: boolean;
  strictMode?: boolean;
}

// Internal utility types
export interface SeparatedProps {
  sprinklesProps: Record<string, any>;
  remainingProps: Record<string, any>;
}

export interface TransformTemplateOptions {
  sourceCode: any;
  variables?: any[];
  sprinklesProps: Record<string, any>;
  remainingProps: Record<string, any>;
  isArrayContext?: boolean;
}

export interface CheckDefinedValueInSprinklesParams {
  sprinklesConfig: SprinklesProperties;
  shorthands: string[] | undefined;
  propName: string;
  value: string | number;
}

export interface SeparatePropsParams {
  sprinklesConfig: SprinklesProperties;
  shorthands: string[] | undefined;
  properties: PropertyNode[];
  sourceCode: any;
}

export interface CheckSeparatedCorrectlyParams {
  sprinklesConfig: SprinklesProperties;
  shorthands: string[] | undefined;
  sourceCode: any;
  sprinklesProps: PropertyNode[] | Record<string, any>;
  remainingProps: PropertyNode[] | Record<string, any>;
}

// AST node types (simplified)
export interface PropertyNode {
  type: string;
  key: {
    name?: string;
    value?: string;
  };
  value: any;
}

export interface ObjectNode {
  type: 'ObjectExpression';
  properties: PropertyNode[];
}

export interface ArrayNode {
  type: 'ArrayExpression';
  elements: any[];
}

export interface CallExpressionNode {
  type: 'CallExpression';
  callee: {
    name: string;
  };
  arguments: any[];
}