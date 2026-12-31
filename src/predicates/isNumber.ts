import { Predicate } from './Predicate.js';

/**
 * @desc Ensures that the `value` is a {@link Number}.
 *
 * @example
 * import { ensure, isNumber, TinyType } from 'tiny-types';
 *
 * class Percentage extends TinyType {
 *     constructor(public readonly value: number) {
 *         ensure('Percentage', value, isNumber());
 *     }
 * }
 *
 * @returns {Predicate<number, number>}
 */
export function isNumber(): Predicate<number, number> {
    return Predicate.to(`be a number`, (value: number) => typeof value === 'number');
}
