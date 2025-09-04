// eslint.config.js
// Configuración de ESLint para mantener buenas prácticas de código en React.

import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist"]), // Ignoramos la carpeta de build

  {
    files: ["**/*.{js,jsx}"], // ESLint se aplicará a estos archivos
    extends: [
      js.configs.recommended, // Configuración base de JS
      reactHooks.configs["recommended-latest"], // Buenas prácticas con React Hooks
      reactRefresh.configs.vite, // Integración con Vite
    ],
    languageOptions: {
      ecmaVersion: "latest", // Soporta lo más reciente de JS
      globals: globals.browser, // Reconoce variables globales de navegador
      parserOptions: {
        ecmaFeatures: { jsx: true }, // Soporta JSX
        sourceType: "module", // Usamos módulos ES
      },
    },
    rules: {
      "no-unused-vars": ["error", { varsIgnorePattern: "^[A-Z_]" }], // Evita variables no usadas
    },
  },
]);
