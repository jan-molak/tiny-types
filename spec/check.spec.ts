import { describe, expect, it, vi } from 'vitest';

import { check, isDefined } from '../src';

/** @test {check} */
describe('check', () => {

    it('behaves like ensure and logs a deprecation warning', () => {
        const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => void 0);

        try {
            expect(check('value', 42, isDefined())).toEqual(42);
            expect(consoleWarn)
                .toHaveBeenCalledWith('ensure has been deprecated. Please use `ensure` instead');
        }
        finally {
            consoleWarn.mockRestore();
        }
    });
});
