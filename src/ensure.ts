import { and, Failure, Predicate } from './predicates/index.js';

/**
 * @desc The `ensure` function verifies if the value meets the specified {Predicate}s.
 *
 * @example <caption>Basic usage</caption>
 * import { ensure, isDefined } from 'tiny-types'
 *
 * const username = 'jan-molak'
 * ensure('Username', username, isDefined());
 *
 * @example <caption>Ensuring validity of a domain object upon creation</caption>
 * import { TinyType, ensure, isDefined, isInteger, isInRange } from 'tiny-types'
 *
 * class Age extends TinyType {
 *   constructor(public readonly value: number) {
 *     ensure('Age', value, isDefined(), isInteger(), isInRange(0, 125));
 *   }
 * }
 *
 * @example <caption>Narrowing the type of a value that might be missing</caption>
 * import { ensure, isNotBlank } from 'tiny-types'
 *
 * const baseApiUrl: string = ensure('baseApiUrl', process.env.BASE_API_URL, isNotBlank())
 *
 * @param {string} name - the name of the value to check.
 *      This name will be included in the error message should the check fail
 * @param {T} value - the argument to check
 * @param {...Array<Predicate<T>>} predicates - a list of predicates to check the value against
 * @returns {T} - if the original value passes all the predicates, it's returned from the function,
 *  typed as narrowly as the first three predicates guarantee, such as `string` for a `string | undefined`
 *  that passes {@link isNotBlank}
 */
export function ensure<T, G1 = unknown, G2 = unknown, G3 = unknown>(
    name: string,
    value: T,
    ...predicates: [ Predicate<T, G1>?, Predicate<T, G2>?, Predicate<T, G3>?, ...Array<Predicate<T>> ]
): T & G1 & G2 & G3 {
    const result = and(...(predicates as Array<Predicate<T>>)).check(value);

    if (result instanceof Failure) {
        throw new Error(`${ name } should ${ result.description }`);    // eslint-disable-line unicorn/prefer-type-error
    }

    // the predicates guarantee what the narrower type says, once they've all passed
    return result.value as T & G1 & G2 & G3;
}
