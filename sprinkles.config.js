/**
 * Example sprinkles configuration for @sprinkles-lint/eslint-plugin
 * 
 * This file should match your actual vanilla-extract sprinkles configuration
 */

export const properties = {
  // Layout properties
  position: ['absolute', 'relative', 'fixed', 'sticky'],
  display: ['none', 'flex', 'inline-flex', 'block', 'inline', 'grid', 'inline-grid'],
  flexDirection: ['row', 'column', 'row-reverse', 'column-reverse'],
  justifyContent: ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'],
  alignItems: ['stretch', 'flex-start', 'center', 'flex-end', 'baseline'],
  
  // Spacing properties
  padding: [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64],
  margin: [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64],
  gap: [0, 4, 8, 12, 16, 20, 24, 32],
  
  // Sizing properties
  width: ['auto', '100%', 'fit-content', 'max-content', 'min-content'],
  height: ['auto', '100%', 'fit-content', 'max-content', 'min-content'],
  minWidth: [0, '100%'],
  maxWidth: ['none', '100%', 'max-content'],
  
  // Typography properties
  fontSize: [12, 14, 16, 18, 20, 24, 32, 48],
  fontWeight: [400, 500, 600, 700],
  lineHeight: [1, 1.2, 1.4, 1.6, 2],
  textAlign: ['left', 'center', 'right', 'justify'],
  
  // Color properties (object format example)
  color: {
    'gray-50': '#f9fafb',
    'gray-100': '#f3f4f6',
    'gray-200': '#e5e7eb',
    'gray-300': '#d1d5db',
    'gray-400': '#9ca3af',
    'gray-500': '#6b7280',
    'gray-600': '#4b5563',
    'gray-700': '#374151',
    'gray-800': '#1f2937',
    'gray-900': '#111827',
    'blue-500': '#3b82f6',
    'blue-600': '#2563eb',
    'red-500': '#ef4444',
    'green-500': '#10b981',
  },
  
  backgroundColor: {
    'transparent': 'transparent',
    'white': '#ffffff',
    'gray-50': '#f9fafb',
    'gray-100': '#f3f4f6',
    'gray-900': '#111827',
    'blue-500': '#3b82f6',
    'red-500': '#ef4444',
    'green-500': '#10b981',
  },
  
  borderColor: {
    'transparent': 'transparent',
    'current': 'currentColor',
    'gray-200': '#e5e7eb',
    'gray-300': '#d1d5db',
    'blue-500': '#3b82f6',
  },
  
  // Border properties
  borderRadius: [0, 2, 4, 6, 8, 12, 16, 24],
  borderWidth: [0, 1, 2, 4],
  
  // Other properties
  cursor: ['auto', 'default', 'pointer', 'wait', 'text', 'move', 'not-allowed'],
  userSelect: ['none', 'auto', 'text', 'all'],
  pointerEvents: ['none', 'auto'],
  visibility: ['visible', 'hidden'],
  overflow: ['visible', 'hidden', 'scroll', 'auto'],
  overflowX: ['visible', 'hidden', 'scroll', 'auto'],
  overflowY: ['visible', 'hidden', 'scroll', 'auto'],
  
  // Z-index
  zIndex: [0, 1, 10, 20, 30, 40, 50],
  
  // Transform
  transform: ['none'],
  transformOrigin: ['center', 'top', 'top-right', 'right', 'bottom-right', 'bottom', 'bottom-left', 'left', 'top-left'],
  
  // Transition
  transition: ['none', 'all', 'colors', 'opacity', 'shadow', 'transform'],
  transitionDuration: ['75ms', '100ms', '150ms', '200ms', '300ms', '500ms', '700ms', '1000ms'],
  transitionTimingFunction: ['linear', 'ease-in', 'ease-out', 'ease-in-out'],
};

// Shorthand properties
export const shorthands = [
  'px', // paddingLeft + paddingRight
  'py', // paddingTop + paddingBottom
  'mx', // marginLeft + marginRight  
  'my', // marginTop + marginBottom
];

// Default export for compatibility
export default {
  properties,
  shorthands,
};