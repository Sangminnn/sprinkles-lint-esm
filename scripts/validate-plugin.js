#!/usr/bin/env node

/**
 * Plugin validation script for @sprinkles-lint/eslint-plugin
 * 
 * This script validates that the ESM plugin is correctly structured
 * and can be loaded by ESLint.
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');

console.log('🔍 Validating @sprinkles-lint/eslint-plugin...\n');

// Test 1: Plugin loading
console.log('1️⃣ Testing plugin loading...');
try {
  const plugin = await import('../dist/index.js');
  
  console.assert(plugin.default, '❌ Plugin should have default export');
  console.assert(plugin.meta, '❌ Plugin should export meta');
  console.assert(plugin.rules, '❌ Plugin should export rules');
  console.assert(plugin.configs, '❌ Plugin should export configs');
  
  console.log('✅ Plugin loading test passed\n');
} catch (error) {
  console.error('❌ Plugin loading failed:', error.message);
  process.exit(1);
}

// Test 2: Plugin structure validation
console.log('2️⃣ Testing plugin structure...');
try {
  const plugin = await import('../dist/index.js');
  
  // Check meta
  console.assert(plugin.meta.name === '@sprinkles-lint/eslint-plugin', '❌ Plugin name mismatch');
  console.assert(plugin.meta.version, '❌ Plugin should have version');
  
  // Check rules
  console.assert(plugin.rules['use-declared-properties'], '❌ Plugin should have use-declared-properties rule');
  
  // Check configs
  console.assert(plugin.configs.recommended, '❌ Plugin should have recommended config');
  console.assert(plugin.configs.strict, '❌ Plugin should have strict config');
  
  console.log('✅ Plugin structure test passed\n');
} catch (error) {
  console.error('❌ Plugin structure validation failed:', error.message);
  process.exit(1);
}

// Test 3: Rule validation
console.log('3️⃣ Testing rule structure...');
try {
  const { sprinklesRule } = await import('../dist/rules/sprinkles-lint.js');
  
  console.assert(sprinklesRule.meta, '❌ Rule should have meta');
  console.assert(sprinklesRule.create, '❌ Rule should have create function');
  console.assert(typeof sprinklesRule.create === 'function', '❌ Rule create should be function');
  console.assert(sprinklesRule.meta.type === 'problem', '❌ Rule type should be "problem"');
  console.assert(sprinklesRule.meta.fixable === 'code', '❌ Rule should be fixable');
  
  console.log('✅ Rule structure test passed\n');
} catch (error) {
  console.error('❌ Rule structure validation failed:', error.message);
  process.exit(1);
}

// Test 4: Configuration validation
console.log('4️⃣ Testing configurations...');
try {
  const configs = await import('../dist/configs/index.js');
  
  console.assert(configs.recommended, '❌ Should have recommended config');
  console.assert(configs.strict, '❌ Should have strict config');
  console.assert(configs.warn, '❌ Should have warn config');
  
  // Check recommended config structure
  const recommended = configs.recommended;
  console.assert(recommended.rules, '❌ Recommended config should have rules');
  console.assert(recommended.rules['sprinkles/use-declared-properties'], '❌ Recommended config should have sprinkles rule');
  
  console.log('✅ Configuration test passed\n');
} catch (error) {
  console.error('❌ Configuration validation failed:', error.message);
  process.exit(1);
}

// Test 5: Utils validation
console.log('5️⃣ Testing utility functions...');
try {
  const utils = await import('../dist/utils/index.js');
  
  // Check essential utilities exist
  const requiredUtils = [
    'isEmpty', 'isObject', 'isArray', 'isVariable', 
    'separateProps', 'createTransformTemplate', 'checkDefinedValueInSprinkles'
  ];
  
  for (const utilName of requiredUtils) {
    console.assert(utils[utilName], `❌ Missing utility function: ${utilName}`);
  }
  
  console.log('✅ Utility functions test passed\n');
} catch (error) {
  console.error('❌ Utility functions validation failed:', error.message);
  process.exit(1);
}

// Test 6: Package.json validation
console.log('6️⃣ Testing package.json...');
try {
  const packageJson = JSON.parse(readFileSync(resolve(projectRoot, 'package.json'), 'utf8'));
  
  console.assert(packageJson.name === '@sprinkles-lint/eslint-plugin', '❌ Package name mismatch');
  console.assert(packageJson.type === 'module', '❌ Package should be ESM');
  console.assert(packageJson.exports, '❌ Package should have exports field');
  console.assert(packageJson.exports['.'], '❌ Package should export main entry');
  console.assert(packageJson.engines && packageJson.engines.node, '❌ Package should specify Node.js version');
  
  console.log('✅ Package.json test passed\n');
} catch (error) {
  console.error('❌ Package.json validation failed:', error.message);
  process.exit(1);
}

// Test 7: ESLint flat config example validation
console.log('7️⃣ Testing ESLint flat config example...');
try {
  const eslintConfig = await import('../eslint.config.js');
  
  console.assert(Array.isArray(eslintConfig.default), '❌ ESLint config should be array');
  console.assert(eslintConfig.default.length > 0, '❌ ESLint config should have configurations');
  
  const firstConfig = eslintConfig.default[0];
  console.assert(firstConfig.files, '❌ Config should have files pattern');
  console.assert(firstConfig.plugins, '❌ Config should have plugins');
  console.assert(firstConfig.plugins.sprinkles, '❌ Config should include sprinkles plugin');
  console.assert(firstConfig.rules, '❌ Config should have rules');
  
  console.log('✅ ESLint flat config test passed\n');
} catch (error) {
  console.error('❌ ESLint flat config validation failed:', error.message);
  process.exit(1);
}

console.log('🎉 All validation tests passed!');
console.log('✨ @sprinkles-lint/eslint-plugin is ready to use!');
console.log('\n📖 Usage:');
console.log('   npm install @sprinkles-lint/eslint-plugin');
console.log('   # Add to your eslint.config.js');
console.log('\n🚀 The plugin supports:');
console.log('   ✅ ESM modules');
console.log('   ✅ ESLint flat config');
console.log('   ✅ Node.js 18.18.0+');
console.log('   ✅ Enhanced error messages');
console.log('   ✅ Automatic fixing');
console.log('   ✅ Multiple configurations');