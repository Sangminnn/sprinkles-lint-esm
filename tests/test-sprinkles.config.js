/**
 * Test sprinkles configuration for testing
 */

export const properties = {
  // Color properties
  color: {
    'blue-500': '#3b82f6',
    'red-500': '#ef4444',
    'gray-100': '#f3f4f6',
    'white': '#ffffff',
  },
  
  backgroundColor: {
    'blue-500': '#3b82f6',
    'red-500': '#ef4444',
    'gray-100': '#f3f4f6',
    'transparent': 'transparent',
  },
  
  // Spacing properties (array format)
  padding: [0, 4, 8, 12, 16, 24, 32],
  margin: [0, 4, 8, 12, 16, 24, 32],
  gap: [0, 4, 8, 12, 16, 24],
  
  // Typography
  fontSize: [12, 14, 16, 18, 24, 32],
  fontWeight: [400, 500, 600, 700],
  
  // Layout
  display: ['none', 'block', 'flex', 'grid'],
  position: ['static', 'relative', 'absolute', 'fixed'],
  
  // Border
  borderRadius: [0, 2, 4, 8, 12, 16],
  borderWidth: [0, 1, 2, 4],
};

export const shorthands = ['px', 'py', 'mx', 'my'];

export default {
  properties,
  shorthands,
};