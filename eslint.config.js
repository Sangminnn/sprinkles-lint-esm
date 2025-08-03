/**
 * ESLint Flat Configuration Example for @sprinkles-lint/eslint-plugin
 * 
 * This file demonstrates how to use the ESM version of sprinkles-lint
 * with ESLint's flat configuration format.
 */

import sprinklesLint from './dist/index.js';

export default [
  {
    // Target files
    files: ["**/*.js", "**/*.jsx", "**/*.ts", "**/*.tsx"],
    
    // Use the plugin
    plugins: {
      "sprinkles": sprinklesLint,
    },
    
    // Configure rules
    rules: {
      "sprinkles/use-declared-properties": [
        "error",
        {
          // Path to your sprinkles configuration
          configPath: './sprinkles.config.js',
          
          // Enable strict mode for enhanced checking
          strictMode: false,
          
          // Enable automatic fixing
          autoFix: true,
          
          // Severity level
          severity: 'error'
        }
      ],
    },
  },
  
  // TypeScript-specific configuration
  {
    files: ["**/*.ts", "**/*.tsx"],
    plugins: {
      "sprinkles": sprinklesLint,
    },
    rules: {
      "sprinkles/use-declared-properties": [
        "error",
        {
          configPath: './sprinkles.config.js',
          strictMode: true, // More strict for TypeScript
        }
      ],
    },
  },
  
  // Development files - more lenient
  {
    files: ["**/*.dev.js", "**/*.stories.js", "**/*.test.js"],
    plugins: {
      "sprinkles": sprinklesLint,
    },
    rules: {
      "sprinkles/use-declared-properties": "warn", // Just warnings for dev files
    },
  },
];