import eslint from '@eslint/js';
import stylisticPlugin from '@stylistic/eslint-plugin';
import eslintPluginSimpleImportSort from 'eslint-plugin-simple-import-sort';
import eslintPluginUnicorn from 'eslint-plugin-unicorn';
import eslintPluginUnusedImports from 'eslint-plugin-unused-imports';
import tseslint from 'typescript-eslint';

export default tseslint.config(
    // Global ignores (replaces ignorePatterns)
    {
        ignores: [
            '**/node_modules/**',
            '**/esm/**',
            '**/lib/**',
            'docs/**',
            'reports/**',
            '**/*.d.ts',
        ],
    },

    // Recommended configurations, previously listed under "extends"
    {
        files: ['**/*.ts'],
        extends: [
            eslint.configs.recommended,
            tseslint.configs.recommended,
            eslintPluginUnicorn.configs.recommended,
        ],
    },

    // Base configuration for all TypeScript files
    {
        files: ['**/*.ts'],
        linterOptions: {
            reportUnusedDisableDirectives: 'warn',
        },
        languageOptions: {
            parser: tseslint.parser,
            parserOptions: {
                project: ['./tsconfig.eslint.json'],
            },
        },
        plugins: {
            '@typescript-eslint': tseslint.plugin,
            '@stylistic': stylisticPlugin,
            'simple-import-sort': eslintPluginSimpleImportSort,
            'unused-imports': eslintPluginUnusedImports,
        },
        rules: {
            // Import sorting
            'simple-import-sort/imports': 'error',
            'simple-import-sort/exports': 'error',
            'sort-imports': 'off',

            // Unused imports
            'unused-imports/no-unused-imports': 'error',

            // Formatting
            'no-multiple-empty-lines': ['warn', { max: 1 }],

            // Stylistic rules (moved from @typescript-eslint in v8)
            '@stylistic/indent': ['error', 4, {
                MemberExpression: 'off',
                SwitchCase: 1,
            }],
            '@stylistic/quotes': ['error', 'single', {
                allowTemplateLiterals: 'always',
                avoidEscape: true,
            }],

            // TypeScript rules
            '@typescript-eslint/explicit-module-boundary-types': ['error', {
                allowHigherOrderFunctions: true,
            }],
            '@typescript-eslint/no-explicit-any': 'off',
            '@typescript-eslint/no-unused-vars': ['warn', {
                args: 'none',
                vars: 'all',
                varsIgnorePattern: '^.*_$',
            }],

            // Unicorn rules
            'unicorn/empty-brace-spaces': 'off',
            'unicorn/filename-case': ['error', {
                cases: {
                    kebabCase: true,
                    pascalCase: true,
                    camelCase: true,
                },
            }],
            'unicorn/import-style': ['error', {
                styles: {
                    path: false,
                },
            }],
            'unicorn/no-for-each': 'off',
            'unicorn/no-array-reduce': 'off',
            'unicorn/no-array-callback-reference': 'off',
            'unicorn/no-null': 'off',
            'unicorn/no-static-only-class': 'off',
            'unicorn/numeric-separators-style': 'off',
            'unicorn/prefer-array-flat': 'off',
            'unicorn/prefer-object-from-entries': 'off',
            'unicorn/prefer-module': 'off',
            'unicorn/prefer-node-protocol': 'off',
            'unicorn/prefer-spread': 'off',
            'unicorn/name-replacements': ['error', {
                allowList: {
                    acc: true,
                    args: true,
                    i: true,
                    proto: true,
                },
            }],
            'unicorn/switch-case-braces': 'off',

            // Rules added to unicorn/recommended between v56 and v81, not adopted yet
            'unicorn/consistent-boolean-name': 'off',
            'unicorn/consistent-class-member-order': 'off',
            'unicorn/consistent-compound-words': 'off',
            'unicorn/no-array-sort': 'off',
            'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',     // esdoc relies on JSDoc-style comments
            'unicorn/no-unnecessary-boolean-comparison': 'off',
            'unicorn/no-unsafe-property-key': 'off',
            'unicorn/no-useless-coercion': 'off',
            'unicorn/no-useless-recursion': 'off',
            'unicorn/prefer-combined-guards': 'off',
            'unicorn/prefer-global-number-constants': 'off',
            'unicorn/prefer-number-is-safe-integer': 'off',
            'unicorn/require-array-sort-compare': 'off',
            'unicorn/single-line-block-comment-style': 'off',
        },
    },
);
