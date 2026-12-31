import { Predicate } from './Predicate.js';

/**
 * @desc Ensures that the `value` is an integer {@link Number}.
 *
 * @example
 * import { ensure, isInteger, TinyType } from 'tiny-types';
 *
 * class AgeInYears extends TinyType {
 *     constructor(public readonly value: number) {
 *         ensure('Age in years', value, isInteger());
 *     }
 * }
 *
 * @returns {Predicate<number, number>}
 */
export function isInteger(): Predicate<number, number> {
    return Predicate.to(`be an integer`, (value: number) =>
        typeof value === 'number' &&
        Number.isFinite(value) &&
        Math.floor(value) === value,
    );
}
