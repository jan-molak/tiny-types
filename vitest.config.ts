import ts from 'typescript';
import { defineConfig, type Plugin } from 'vitest/config';

/**
 * Oxc, which Vite 8 uses to transform TypeScript, doesn't support standard (TC39) decorators yet:
 * https://github.com/oxc-project/oxc/issues/9170
 * Until it does, files that use decorators are transformed with the TypeScript compiler instead.
 */
function standardDecorators(): Plugin {
    return {
        name: 'standard-decorators',
        enforce: 'pre',
        transform(code, id) {
            if (! id.endsWith('.ts') || ! /^\s*@\w/m.test(code)) {
                return;
            }

            const output = ts.transpileModule(code, {
                fileName: id,
                compilerOptions: {
                    target: ts.ScriptTarget.ES2022,
                    module: ts.ModuleKind.ESNext,
                    sourceMap: true,
                },
            });

            return { code: output.outputText, map: output.sourceMapText };
        },
    };
}

export default defineConfig({
    oxc: {
        target: 'es2023',
    },
    plugins: [ standardDecorators() ],
    test: {
        include: [
            'spec/**/*.spec.ts',
        ],
        coverage: {
            provider: 'v8',
            reportsDirectory: './reports/coverage',
            reporter: [ 'lcov', 'text' ],
            include: [ 'src/**/*.ts' ],
            exclude: [ 'lib', 'node_modules', 'spec', 'src/types' ],
        },
    },
});
