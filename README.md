# @sprinkles-lint/eslint-plugin

> 🚀 Modern ESM ESLint plugin for vanilla-extract sprinkles with enhanced features

[![npm version](https://badge.fury.io/js/%40sprinkles-lint%2Feslint-plugin.svg)](https://badge.fury.io/js/%40sprinkles-lint%2Feslint-plugin)
[![Node.js Version](https://img.shields.io/node/v/@sprinkles-lint/eslint-plugin.svg)](https://nodejs.org/)

A next-generation ESLint plugin that helps you use vanilla-extract sprinkles more effectively by detecting when you should use predefined sprinkles properties instead of inline styles.

> ⚠️ **Warning**: This package is an ESM version of the existing sprinkles-lint package, created with the assistance of Claude Code. It is currently a work in progress and not yet production-ready.

## ✨ Features

- 🎯 **ESM First** - Built with modern ES modules
- ⚡ **ESLint Flat Config** - Native support for ESLint 9.x flat configuration
- 🔧 **Auto-fixing** - Automatically converts styles to sprinkles
- 🎨 **Enhanced Error Messages** - Clear, actionable error messages
- 📝 **TypeScript Ready** - Full TypeScript support
- 🚀 **Node.js 18.18.0+** - Modern Node.js runtime support
- 🔄 **Value Conversion** - Automatically converts CSS values to sprinkles keys
- 📦 **Multiple Configs** - Recommended, strict, and warning configurations

## 🆚 Comparison with Legacy Version

| Feature             | Legacy (`eslint-plugin-sprinkles-lint`) | Modern (`@sprinkles-lint/eslint-plugin`) |
| ------------------- | --------------------------------------- | ---------------------------------------- |
| **Module System**   | CommonJS                                | ESM                                      |
| **ESLint Version**  | 8.x                                     | 8.21.0+ (optimized for 9.x)              |
| **Configuration**   | Legacy + Flat config                    | Flat config native                       |
| **Node.js Support** | 14+                                     | 18.18.0+                                 |
| **Error Messages**  | Basic                                   | Enhanced with context                    |
| **Auto-fixing**     | Basic                                   | Advanced with validation                 |
| **Performance**     | Good                                    | Optimized for modern runtimes            |

## 📦 Installation

```bash
# npm
npm install --save-dev @sprinkles-lint/eslint-plugin

# yarn
yarn add --dev @sprinkles-lint/eslint-plugin

# pnpm
pnpm add --save-dev @sprinkles-lint/eslint-plugin
```

## 🚀 Quick Start

### 1. Create your sprinkles configuration

```javascript
// sprinkles.config.js
export const properties = {
  color: {
    "blue-500": "#3b82f6",
    "red-500": "#ef4444",
    "gray-100": "#f3f4f6",
  },
  padding: [0, 4, 8, 12, 16, 24, 32],
  margin: [0, 4, 8, 12, 16, 24, 32],
  fontSize: [12, 14, 16, 18, 24],
};

export const shorthands = ["px", "py", "mx", "my"];

export default { properties, shorthands };
```

### 2. Configure ESLint (Flat Config)

```javascript
// eslint.config.js
import sprinklesLint from "@sprinkles-lint/eslint-plugin";

export default [
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: {
      sprinkles: sprinklesLint,
    },
    rules: {
      "sprinkles/use-declared-properties": [
        "error",
        {
          configPath: "./sprinkles.config.js",
        },
      ],
    },
  },
];
```

### 3. Use predefined configurations

```javascript
// eslint.config.js
import sprinklesLint from "@sprinkles-lint/eslint-plugin";

export default [
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    ...sprinklesLint.configs.recommended,
    rules: {
      ...sprinklesLint.configs.recommended.rules,
      "sprinkles/use-declared-properties": [
        "error",
        { configPath: "./sprinkles.config.js" },
      ],
    },
  },
];
```

## ⚙️ Configuration Options

### Rule Options

```typescript
interface RuleOptions {
  configPath: string; // Path to sprinkles config (required)
  severity?: "error" | "warn"; // Rule severity (default: 'error')
  autoFix?: boolean; // Enable auto-fixing (default: true)
  strictMode?: boolean; // Enable strict mode (default: false)
}
```

### Available Configurations

- **`recommended`** - Standard configuration with error level
- **`strict`** - Strict mode with enhanced checking
- **`warn`** - Warning level instead of errors

## 📝 Rule: `sprinkles/use-declared-properties`

Detects when you should use sprinkles properties instead of inline CSS.

### ❌ Incorrect

```javascript
const styles = style({
  color: "#3b82f6", // Should use sprinkles
  padding: 16, // Should use sprinkles
  fontSize: 14, // Should use sprinkles
});
```

### ✅ Correct

```javascript
const styles = sprinkles({
  color: "blue-500", // Using sprinkles
  padding: 16, // Using sprinkles
  fontSize: 14, // Using sprinkles
});
```

### 🔄 Auto-fixing Examples

**Before:**

```javascript
const buttonStyle = style({
  backgroundColor: "#ef4444",
  padding: 16,
  borderRadius: 8,
  fontSize: 14,
  cursor: "pointer",
});
```

**After:**

```javascript
const buttonStyle = sprinkles({
  backgroundColor: "red-500",
  padding: 16,
  fontSize: 14,
  cursor: "pointer",
});
```

## 🎨 Advanced Usage

### Mixed Styles with Sprinkles

```javascript
// ❌ Before
const mixedStyle = style([
  {
    backgroundColor: "#3b82f6", // Should be in sprinkles
    padding: 16, // Should be in sprinkles
  },
  {
    "&:hover": {
      opacity: 0.8, // Custom CSS (stays in style)
    },
  },
]);

// ✅ After (auto-fixed)
const mixedStyle = style([
  sprinkles({
    backgroundColor: "blue-500",
    padding: 16,
  }),
  {
    "&:hover": {
      opacity: 0.8,
    },
  },
]);
```

### Recipe Integration

```javascript
// ❌ Before
const buttonRecipe = recipe({
  base: {
    padding: 16, // Should use sprinkles
    fontSize: 14, // Should use sprinkles
    borderStyle: "solid", // Custom CSS
  },
});

// ✅ After (auto-fixed)
const buttonRecipe = recipe({
  base: [
    sprinkles({
      padding: 16,
      fontSize: 14,
    }),
    {
      borderStyle: "solid",
    },
  ],
});
```

### StyleVariants Integration

```javascript
// ❌ Before
const variants = styleVariants({
  primary: {
    backgroundColor: "#3b82f6", // Should use sprinkles
    color: "#ffffff", // Should use sprinkles
  },
  secondary: {
    backgroundColor: "#6b7280", // Should use sprinkles
    color: "#ffffff", // Should use sprinkles
  },
});

// ✅ After (auto-fixed)
const variants = styleVariants({
  primary: sprinkles({
    backgroundColor: "blue-500",
    color: "white",
  }),
  secondary: sprinkles({
    backgroundColor: "gray-500",
    color: "white",
  }),
});
```

## 🔧 Development

### Testing the Plugin

```bash
# Run validation
npm run validate

# Test with sample files
npm test
```

### Project Structure

```
@sprinkles-lint/eslint-plugin/
├── src/
│   ├── index.js              # Main plugin export
│   ├── rules/
│   │   └── sprinkles-lint.js # Enhanced rule implementation
│   ├── configs/
│   │   └── index.js          # Predefined configurations
│   └── utils/
│       └── index.js          # Utility functions
├── scripts/
│   └── validate-plugin.js    # Plugin validation
├── eslint.config.js          # Flat config example
├── sprinkles.config.js       # Example sprinkles config
└── package.json
```

## 🔗 Migration from Legacy Version

If you're using the legacy `eslint-plugin-sprinkles-lint`:

### 1. Install the new version

```bash
npm uninstall eslint-plugin-sprinkles-lint
npm install --save-dev @sprinkles-lint/eslint-plugin
```

### 2. Update your configuration

**Old (.eslintrc.js):**

```javascript
module.exports = {
  plugins: ["sprinkles-lint"],
  rules: {
    "sprinkles-lint/no-use-style-declared-sprinkles": "error",
  },
};
```

**New (eslint.config.js):**

```javascript
import sprinklesLint from "@sprinkles-lint/eslint-plugin";

export default [
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: {
      sprinkles: sprinklesLint,
    },
    rules: {
      "sprinkles/use-declared-properties": "error",
    },
  },
];
```

### 3. Update rule name

- **Old:** `sprinkles-lint/no-use-style-declared-sprinkles`
- **New:** `sprinkles/use-declared-properties`

## 📋 Requirements

- **Node.js:** 18.18.0 or higher
- **ESLint:** 8.21.0 or higher (9.x recommended)
- **vanilla-extract:** Any version with sprinkles

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT © Sangminnn

## 🔗 Links

- [npm package](https://www.npmjs.com/package/@sprinkles-lint/eslint-plugin)
- [GitHub repository](https://github.com/Sangminnn/sprinkles-lint-esm)
- [Legacy version](https://www.npmjs.com/package/eslint-plugin-sprinkles-lint)
- [vanilla-extract](https://vanilla-extract.style/)

---

**Made with ❤️ for the vanilla-extract community**
