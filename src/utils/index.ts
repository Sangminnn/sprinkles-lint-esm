/**
 * Utility functions for sprinkles lint rule (ESM version)
 */

import type { 
  SeparatedProps, 
  TransformTemplateOptions,
  PropertyNode,
  ObjectNode,
  ArrayNode,
  CheckDefinedValueInSprinklesParams,
  SeparatePropsParams,
  CheckSeparatedCorrectlyParams
} from '../types/index.js';

// Basic type checking utilities
export const isEmpty = (props: Record<string, any>): boolean => Object.keys(props).length === 0;

export const isObject = (node: any): node is ObjectNode => node?.type === 'ObjectExpression';

export const isArray = (node: any): node is ArrayNode => node?.type === 'ArrayExpression';

export const isStyleArray = (node: any): boolean => 
  node?.type === 'CallExpression' && node.callee.name === 'style' && isArray(node.arguments[0]);

export const isVariable = (node: any): boolean => {
  return node.type === 'Identifier' || node.type === 'CallExpression' || node.type === 'MemberExpression';
};

export const isSelector = (propName: string): boolean => {
  return propName.startsWith(':') || propName.startsWith('&');
};

export const hasSelectors = (properties: PropertyNode[]): boolean => {
  return properties.some((prop) => isSelector((prop.key.name || prop.key.value) ?? ''));
};

export const hasNestedSelectors = (properties: PropertyNode[]): boolean => {
  if (!properties) return false;

  return properties.some((prop) => {
    const propName = (prop.key.name || prop.key.value) ?? '';
    if (isSelector(propName)) {
      return true;
    }

    if (isObject(prop.value) && prop.value.properties) {
      return hasNestedSelectors(prop.value.properties);
    }

    return false;
  });
};

export const isSprinklesCall = (node: any): boolean => {
  return node?.type === 'CallExpression' && node.callee.name === 'sprinkles';
};

export const findSprinklesCallInArray = (arrayNode: ArrayNode): any => {
  return arrayNode.elements.find((element) => 
    isSprinklesCall(element) && element.arguments?.[0]?.type === 'ObjectExpression'
  );
};

// Enhanced sprinkles configuration checking
export const checkDefinedValueInSprinkles = ({ 
  sprinklesConfig, 
  shorthands, 
  propName, 
  value 
}: CheckDefinedValueInSprinklesParams): boolean => {
  if (shorthands && Array.isArray(shorthands) && shorthands.includes(propName)) {
    return true;
  }

  const configValue = sprinklesConfig[propName];
  if (!configValue) {
    return false;
  }

  const cleanValue = typeof value === 'number' ? value : String(value).replace(/['"]/g, '').trim();

  // Array case
  if (Array.isArray(configValue)) {
    let isIncluded = (configValue as any[]).includes(cleanValue);
    if (!isIncluded && !isNaN(Number(cleanValue))) {
      isIncluded = (configValue as any[]).includes(Number(cleanValue));
    }

    if (!isIncluded && typeof cleanValue === 'string') {
      isIncluded = (configValue as any[]).some((item: any) => 
        typeof item === 'string' && item.toLowerCase() === cleanValue.toLowerCase()
      );
    }

    return isIncluded;
  }

  // Object case
  if (typeof configValue === 'object' && configValue !== null) {
    const keys = Object.keys(configValue);
    const keyIncluded = keys.includes(String(cleanValue));
    if (keyIncluded) return true;

    const values = Object.values(configValue);
    const valuesAsString = values.map((v) => String(v).trim());
    const valueIncluded = valuesAsString.includes(String(cleanValue).trim());

    return valueIncluded;
  }

  return false;
};

export const findKeyByValue = (obj: Record<string, any>, valueToFind: string | number): string | null => {
  const cleanValueToFind = String(valueToFind).replace(/['"]/g, '').trim();

  for (const [key, value] of Object.entries(obj)) {
    const cleanValue = String(value).replace(/['"]/g, '').trim();
    if (cleanValue === cleanValueToFind) {
      return key;
    }
  }
  return null;
};

// Enhanced property separation with better error handling
export const separateProps = ({ 
  sprinklesConfig, 
  shorthands, 
  properties, 
  sourceCode 
}: SeparatePropsParams): SeparatedProps => {
  try {
    const safeShorthands = shorthands && Array.isArray(shorthands) ? [...shorthands] : undefined;

    const sprinklesMap = new Map<string, string>();
    const remainingStyleMap = new Map<string, string>();

    for (const prop of properties) {
      const propName = (prop.key.name || prop.key.value) ?? '';
      const propValue = prop.value;
      const valueText = sourceCode.getText(propValue);

      // Skip already processed properties
      if (sprinklesMap.has(propName) || remainingStyleMap.has(propName)) {
        continue;
      }

      if (isSelector(propName)) {
        remainingStyleMap.set(propName, valueText);
        continue;
      }

      if (isVariable(propValue)) {
        remainingStyleMap.set(propName, valueText);
        continue;
      }

      const cleanValue = valueText.replace(/['"]/g, '');

      const isDefinedValue = checkDefinedValueInSprinkles({
        sprinklesConfig,
        shorthands: safeShorthands,
        propName,
        value: cleanValue,
      });

      if (!isDefinedValue) {
        remainingStyleMap.set(propName, valueText);
        continue;
      }

      const configForProp = sprinklesConfig[propName];
      const isConfigForPropObject = typeof configForProp === 'object' && !Array.isArray(configForProp);
      const isMatching = isConfigForPropObject ? Object.keys(configForProp).includes(cleanValue) : false;

      if (!isConfigForPropObject || isMatching) {
        sprinklesMap.set(propName, valueText);
        continue;
      }

      // Find key by value
      const keyMatchingToValue = findKeyByValue(configForProp as Record<string, any>, cleanValue);
      if (keyMatchingToValue) {
        sprinklesMap.set(propName, `'${keyMatchingToValue}'`);
        continue;
      }

      sprinklesMap.set(propName, valueText);
    }

    const sprinklesProps = Object.fromEntries(sprinklesMap);
    const remainingProps = Object.fromEntries(remainingStyleMap);

    return {
      sprinklesProps,
      remainingProps,
    };
  } catch (error) {
    return {
      sprinklesProps: {},
      remainingProps: {},
    };
  }
};

// Enhanced template creation with better formatting
const isRgbaOrComplexString = (value: string): boolean => {
  return value.includes('rgba') || value.includes('rgb') || value.includes('var') || value.includes('${');
};

export const cleanPropsString = (props: Record<string, any>): string => {
  return Object.entries(props)
    .filter(([key, value]) => key.trim().length > 0 && value !== undefined)
    .map(([key, value]) => {
      const needsQuotes = key.includes(':') || key.includes('-') || key.includes(' ') || key.startsWith('@');
      const formattedKey = needsQuotes ? `'${key}'` : key;

      // Handle complex string values
      if (typeof value === 'string' && isRgbaOrComplexString(value)) {
        return `${formattedKey}: ${value.replace(/\s+/g, ' ').trim()}`;
      }

      // Handle object values
      if (typeof value === 'object' && value !== null) {
        return `${formattedKey}: ${JSON.stringify(value, null, 2)}`;
      }

      // Handle normal values
      const cleanValue = typeof value === 'string' ? value.trim() : value;
      return `${formattedKey}: ${cleanValue}`;
    })
    .filter((prop) => prop.length > 0)
    .join(',\\n    ');
};

export const createTransformTemplate = ({ 
  sourceCode, 
  variables = [], 
  sprinklesProps, 
  remainingProps, 
  isArrayContext = false 
}: TransformTemplateOptions): string => {
  const isSprinklesEmpty = isEmpty(sprinklesProps);
  const isRemainingEmpty = isEmpty(remainingProps);
  const isVariablesEmpty = variables.length === 0;

  // Handle empty cases
  if (isSprinklesEmpty && isRemainingEmpty && isVariablesEmpty) {
    return isArrayContext ? '[]' : '{}';
  }

  const sprinklesString = cleanPropsString(sprinklesProps);
  const remainingString = cleanPropsString(remainingProps);

  // Build elements array
  const elements = [
    ...variables.map((v) => sourceCode.getText(v)),
    ...(isSprinklesEmpty ? [] : [`sprinkles({\\n    ${sprinklesString}\\n  })`]),
    ...(isRemainingEmpty ? [] : [`{\\n    ${remainingString}\\n  }`]),
  ];

  // Return appropriate format
  if (isArrayContext) {
    return `[\\n  ${elements.join(',\\n  ')}\\n]`;
  }

  if (!isVariablesEmpty || !isRemainingEmpty) {
    return `style([\\n  ${elements.join(',\\n  ')}\\n])`;
  }

  if (!isSprinklesEmpty) {
    return `sprinkles({\\n    ${sprinklesString}\\n  })`;
  }

  return '{}';
};

// Improved separation checking with better validation
export const checkSeparatedCorrectly = ({ 
  sprinklesConfig, 
  shorthands, 
  sourceCode, 
  sprinklesProps, 
  remainingProps 
}: CheckSeparatedCorrectlyParams): boolean => {
  try {
    const safeShorthands = shorthands && Array.isArray(shorthands) ? [...shorthands] : undefined;

    const checkSprinklesProps = Array.isArray(sprinklesProps)
      ? sprinklesProps.every((prop) => {
          const propName = (prop.key.name || prop.key.value) ?? '';
          const value = sourceCode.getText(prop.value);
          return checkDefinedValueInSprinkles({
            sprinklesConfig,
            shorthands: safeShorthands,
            propName,
            value,
          });
        })
      : Object.entries(sprinklesProps).every(([propName, value]) => {
          return checkDefinedValueInSprinkles({
            sprinklesConfig,
            shorthands: safeShorthands,
            propName,
            value,
          });
        });

    const checkRemainingProps = Array.isArray(remainingProps)
      ? remainingProps.every((prop) => {
          const propName = (prop.key.name || prop.key.value) ?? '';
          if (isSelector(propName) || isVariable(prop.value)) {
            return true;
          }
          const value = sourceCode.getText(prop.value);
          return !checkDefinedValueInSprinkles({
            sprinklesConfig,
            shorthands: safeShorthands,
            propName,
            value,
          });
        })
      : Object.entries(remainingProps).every(([propName, value]) => {
          if (isSelector(propName)) {
            return true;
          }
          return !checkDefinedValueInSprinkles({
            sprinklesConfig,
            shorthands: safeShorthands,
            propName,
            value,
          });
        });

    return checkSprinklesProps && checkRemainingProps;
  } catch (error) {
    return false;
  }
};