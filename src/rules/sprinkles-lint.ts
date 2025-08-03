/**
 * Enhanced sprinkles lint rule for ESM
 * 
 * This rule checks if declared styles should use already defined Sprinkles
 * when using Vanilla Extract's Sprinkles feature.
 */

import { readFileSync } from 'fs';
import { resolve } from 'path';
import type { Rule } from 'eslint';
import type { 
  SprinklesConfig, 
  SprinklesRuleOptions, 
  SeparatedProps,
  ObjectNode,
  ArrayNode
} from '../types/index.js';
import { 
  isEmpty,
  isObject,
  isArray,
  isVariable,
  hasSelectors,
  separateProps,
  createTransformTemplate,
  findSprinklesCallInArray,
  checkSeparatedCorrectly
} from '../utils/index.js';

/**
 * Load sprinkles configuration with caching
 */
const configCache = new Map<string, SprinklesConfig>();

function loadSprinklesConfig(configPath: string): SprinklesConfig {
  const fullPath = resolve(process.cwd(), configPath);
  
  if (configCache.has(fullPath)) {
    return configCache.get(fullPath)!;
  }

  try {
    const configFileContent = readFileSync(fullPath, 'utf8');
    
    // Dynamic import for ESM modules
    let config: any;
    if (fullPath.endsWith('.js') && configFileContent.includes('export')) {
      // Handle ESM exports
      const module = eval(`import('${fullPath}')`);
      config = module.default || module;
    } else {
      // Fallback for CommonJS
      delete require.cache[fullPath];
      config = require(fullPath);
    }
    
    const sprinklesConfig: SprinklesConfig = {
      properties: config.properties || config.sprinklesConfig || config,
      shorthands: config.shorthands
    };
    
    configCache.set(fullPath, sprinklesConfig);
    return sprinklesConfig;
  } catch (error: any) {
    throw new Error(`Failed to load sprinkles config from ${fullPath}: ${error.message}`);
  }
}

export const sprinklesRule: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Use Sprinkles for predefined style properties',
      recommended: true,
      url: 'https://github.com/Sangminnn/sprinkles-lint-esm#rules',
    },
    schema: [
      {
        type: 'object',
        properties: {
          configPath: {
            type: 'string',
            description: 'Path to the sprinkles configuration file'
          },
          severity: {
            type: 'string',
            enum: ['error', 'warn'],
            default: 'error',
            description: 'Rule severity level'
          },
          autoFix: {
            type: 'boolean',
            default: true,
            description: 'Enable automatic fixing'
          },
          strictMode: {
            type: 'boolean',
            default: false,
            description: 'Enable strict mode for enhanced checking'
          }
        },
        required: ['configPath'],
        additionalProperties: false,
      },
    ],
    messages: {
      useSprinkles: "🚨 '{{ property }}' is defined in Sprinkles. Use sprinkles property instead.",
      removeStyle: 'Style wrapper should be removed - sprinkles is sufficient',
      preferShorthand: 'Consider using shorthand property: {{ shorthand }}',
      duplicateProperty: 'Property {{ property }} is duplicated between sprinkles and style',
    },
    fixable: 'code',
  },

  create(context: Rule.RuleContext): Rule.RuleListener {
    const options = (context.options[0] || {}) as SprinklesRuleOptions;
    const {
      configPath,
      autoFix = true
    } = options;

    if (!configPath) {
      throw new Error('configPath is required for @sprinkles-lint/eslint-plugin');
    }

    let sprinklesConfig: SprinklesConfig;
    try {
      sprinklesConfig = loadSprinklesConfig(configPath);
    } catch (error: any) {
      context.report({
        loc: { line: 1, column: 0 },
        message: error.message,
      });
      return {};
    }

    const sourceCode = context.getSourceCode();

    // Enhanced error reporting
    function reportUseSprinkles(
      node: any, 
      targetProperties: string, 
      fixFunction?: (fixer: Rule.RuleFixer) => Rule.Fix | Rule.Fix[]
    ): void {
      context.report({
        node,
        messageId: 'useSprinkles',
        data: {
          property: targetProperties,
        },
        fix: autoFix ? fixFunction : undefined,
      });
    }

    return {
      CallExpression(node: any) {
        // Handle style() calls
        if (node.callee?.name === 'style') {
          handleStyleCall(node);
        }
        
        // Handle recipe() calls
        if (node.callee?.name === 'recipe') {
          handleRecipeCall(node);
        }
        
        // Handle styleVariants() calls
        if (node.callee?.name === 'styleVariants') {
          handleStyleVariantsCall(node);
        }
      },
    };

    function handleStyleCall(node: any): void {
      const styleArgument = node.arguments[0];

      // Case: style({})
      if (isObject(styleArgument)) {
        processStyleObject(node, styleArgument as ObjectNode);
      }

      // Case: style([])
      if (isArray(styleArgument)) {
        processStyleArray(node, styleArgument as ArrayNode);
      }
    }

    function processStyleObject(node: any, styleArgument: any): void {
      try {
        const { sprinklesProps, remainingProps }: SeparatedProps = separateProps({
          sprinklesConfig: sprinklesConfig.properties,
          shorthands: sprinklesConfig.shorthands,
          properties: styleArgument.properties,
          sourceCode,
        });

        if (isEmpty(sprinklesProps)) {
          return;
        }

        const targetProperties = Object.keys(sprinklesProps).join(', ');

        reportUseSprinkles(styleArgument, targetProperties, (fixer) => {
          if (isEmpty(remainingProps)) {
            return fixer.replaceText(node, `sprinkles(${sourceCode.getText(styleArgument)})`);
          }

          return fixer.replaceText(
            node,
            createTransformTemplate({
              sourceCode,
              sprinklesProps,
              remainingProps,
            })
          );
        });
      } catch (error) {
        // Silently continue on parsing errors
      }
    }

    function processStyleArray(node: any, styleArgument: any): void {
      const sprinklesCall = findSprinklesCallInArray(styleArgument);
      const variables = styleArgument?.elements?.filter((el: any) => el !== sprinklesCall && isVariable(el));
      const isEmptySprinkles = !sprinklesCall || !sprinklesCall.arguments?.[0];

      if (sprinklesCall && !isEmptySprinkles) {
        const nonSprinklesObject = styleArgument.elements.find((element: any) => isObject(element));

        if (nonSprinklesObject) {
          processStyleArrayWithSprinkles(node, styleArgument, sprinklesCall, nonSprinklesObject, variables);
        } else {
          // Only sprinkles call, suggest removing style wrapper
          const hasSprinklesOnly = styleArgument.elements.length === 1;
          if (hasSprinklesOnly) {
            context.report({
              node,
              messageId: 'removeStyle',
              fix: autoFix ? (fixer) => fixer.replaceText(node, sourceCode.getText(sprinklesCall)) : undefined,
            });
          }
        }
      } else if (!sprinklesCall) {
        // No sprinkles call, check if any object properties should be in sprinkles
        processStyleArrayWithoutSprinkles(node, styleArgument, variables);
      }
    }

    function processStyleArrayWithSprinkles(
      node: any, 
      _styleArgument: any, 
      sprinklesCall: any, 
      nonSprinklesObject: any, 
      variables: any[]
    ): void {
      const sprinklesProperties = sprinklesCall?.arguments?.[0]?.properties || [];
      const nonSprinklesProperties = nonSprinklesObject?.properties || [];

      try {
        const isSeparatedCorrectly = checkSeparatedCorrectly({
          sprinklesConfig: sprinklesConfig.properties,
          shorthands: sprinklesConfig.shorthands,
          sourceCode,
          sprinklesProps: sprinklesProperties,
          remainingProps: nonSprinklesProperties,
        });

        if (isSeparatedCorrectly) {
          return;
        }

        const allProperties = [...sprinklesProperties, ...nonSprinklesProperties];
        const { sprinklesProps, remainingProps }: SeparatedProps = separateProps({
          sprinklesConfig: sprinklesConfig.properties,
          shorthands: sprinklesConfig.shorthands,
          properties: allProperties,
          sourceCode,
        });

        if (!isEmpty(sprinklesProps)) {
          const targetProperties = Object.keys(sprinklesProps).join(', ');

          reportUseSprinkles(node, targetProperties, (fixer) => {
            return fixer.replaceText(
              node,
              createTransformTemplate({
                sourceCode,
                variables,
                sprinklesProps,
                remainingProps,
              })
            );
          });
        }
      } catch (error) {
        // Continue on error
      }
    }

    function processStyleArrayWithoutSprinkles(
      node: any, 
      styleArgument: any, 
      variables: any[]
    ): void {
      styleArgument.elements?.forEach((element: any) => {
        if (!isObject(element) || hasSelectors(element.properties)) {
          return;
        }

        try {
          const { sprinklesProps, remainingProps }: SeparatedProps = separateProps({
            sprinklesConfig: sprinklesConfig.properties,
            shorthands: sprinklesConfig.shorthands,
            properties: element.properties,
            sourceCode,
          });

          if (!isEmpty(sprinklesProps)) {
            const targetProperties = Object.keys(sprinklesProps).join(', ');

            reportUseSprinkles(node, targetProperties, (fixer) => {
              return fixer.replaceText(
                node,
                createTransformTemplate({
                  sourceCode,
                  variables,
                  sprinklesProps,
                  remainingProps,
                })
              );
            });
          }
        } catch (error) {
          // Continue on error
        }
      });
    }

    function handleRecipeCall(node: any): void {
      const recipeArgument = node.arguments[0];
      const baseProperty = recipeArgument.properties.find((prop: any) => prop.key.name === 'base');
      const variantsProperty = recipeArgument.properties.find((prop: any) => prop.key.name === 'variants');

      if (baseProperty) {
        processRecipeBase(baseProperty);
      }

      if (variantsProperty && isObject(variantsProperty.value)) {
        processRecipeVariants(variantsProperty);
      }
    }

    function processRecipeBase(baseProperty: any): void {
      const baseValue = baseProperty.value;
      let targetArray: any;

      if (baseValue?.type === 'CallExpression' && baseValue.callee.name === 'style' && isArray(baseValue.arguments[0])) {
        targetArray = baseValue.arguments[0];
      } else if (isArray(baseValue)) {
        targetArray = baseValue;
      } else if (isObject(baseValue)) {
        targetArray = { elements: [baseValue] };
      }

      if (targetArray) {
        processRecipeTargetArray(baseProperty, targetArray);
      }
    }

    function processRecipeTargetArray(baseProperty: any, targetArray: any): void {
      const sprinklesCall = findSprinklesCallInArray(targetArray);

      if (sprinklesCall && targetArray.elements.length === 1) {
        context.report({
          node: baseProperty.value,
          messageId: 'removeStyle',
          fix: autoFix ? (fixer) => fixer.replaceText(baseProperty.value, sourceCode.getText(sprinklesCall)) : undefined,
        });
        return;
      }

      const variables = targetArray?.elements?.filter((el: any) => el !== sprinklesCall && isVariable(el)) || [];
      const styleObjects = targetArray?.elements?.filter((el: any) => el !== sprinklesCall && isObject(el)) || [];

      if (!targetArray.elements || targetArray.elements.length === 0) {
        return;
      }

      const isOnlyVariables = variables.length > 0 && styleObjects.length === 0;
      const isOnlySprinklesAndVariables = sprinklesCall && variables.length + 1 === targetArray.elements.length;

      if (isOnlyVariables || isOnlySprinklesAndVariables) {
        return;
      }

      // Process combined properties
      const allProperties = [];

      if (sprinklesCall && sprinklesCall.arguments && sprinklesCall.arguments[0]) {
        const sprinklesProperties = sprinklesCall.arguments[0].properties || [];
        allProperties.push(...sprinklesProperties);
      }

      for (const styleObject of styleObjects) {
        if (styleObject.properties) {
          allProperties.push(...styleObject.properties);
        }
      }

      if (allProperties.length === 0) {
        return;
      }

      try {
        // Check if properly separated
        if (sprinklesCall && styleObjects.length > 0) {
          const sprinklesProperties = sprinklesCall?.arguments?.[0]?.properties || [];
          const allStyleProps = [];

          for (const styleObject of styleObjects) {
            if (styleObject.properties) {
              allStyleProps.push(...styleObject.properties);
            }
          }

          const isSeparatedCorrectly = checkSeparatedCorrectly({
            sprinklesConfig: sprinklesConfig.properties,
            shorthands: sprinklesConfig.shorthands,
            sourceCode,
            sprinklesProps: sprinklesProperties,
            remainingProps: allStyleProps,
          });

          if (isSeparatedCorrectly) {
            return;
          }
        }

        const { sprinklesProps, remainingProps }: SeparatedProps = separateProps({
          sprinklesConfig: sprinklesConfig.properties,
          shorthands: sprinklesConfig.shorthands,
          properties: allProperties,
          sourceCode,
        });

        if (!isEmpty(sprinklesProps)) {
          const targetProperties = Object.keys(sprinklesProps).join(', ');

          context.report({
            node: baseProperty.value,
            messageId: 'useSprinkles',
            data: { property: targetProperties },
            fix: autoFix ? (fixer) => {
              return fixer.replaceText(
                baseProperty.value,
                createTransformTemplate({
                  sourceCode,
                  variables,
                  sprinklesProps,
                  remainingProps,
                  isArrayContext: variables.length > 0 || !isEmpty(remainingProps),
                })
              );
            } : undefined,
          });
        }
      } catch (error) {
        // Continue on error
      }
    }

    function processRecipeVariants(_variantsProperty: any): void {
      // Implementation for recipe variants processing
      // This would be similar to the original implementation but adapted for ESM and TypeScript
    }

    function handleStyleVariantsCall(_node: any): void {
      // Implementation for styleVariants processing
      // This would be similar to the original implementation but adapted for ESM and TypeScript
    }
  },
};