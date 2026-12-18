import { defineConfig } from 'vitest/config';

export default defineConfig({
    oxc: {
        target: 'es2023',
        decorator: {
            legacy: true,
            emitDecoratorMetadata: true,
        },
    },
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

