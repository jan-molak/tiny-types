/**
 * Type-level specs for `ensure`, checked by `npm run test:types` rather than run by Vitest:
 * each statement compiles only if `ensure` returns the type it describes, and each `@ts-expect-error` only if the call is refused.
 */
import { expectTypeOf } from 'vitest';

import {
    ensure,
    Failure,
    isArray,
    isBoolean,
    isDefined,
    isFunction,
    isGreaterThan,
    isInRange,
    isInstanceOf,
    isInteger,
    isNotBlank,
    isNumber,
    isOneOf,
    isPlainObject,
    isString,
    matches,
    Predicate,
    property,
    Result,
    Success,
} from '../../src/index.js';

declare const maybeString: string | undefined;
declare const nullableString: string | null;
declare const maybeNumber: number | undefined;
declare const anything: unknown;
declare const someNumber: number;

class Animal {
    constructor(public readonly name: string) {}
}

// a predicate a user wrote against the one-parameter Predicate<T>
class IsEven extends Predicate<number> {
    check(value: number): Result<number> {
        return value % 2 === 0
            ? new Success(value)
            : new Failure(value, 'be even');
    }
}

// narrows a value that may be missing to the type a predicate guarantees
expectTypeOf(ensure('value', maybeString, isNotBlank())).toEqualTypeOf<string>();
expectTypeOf(ensure('value', maybeString, isString())).toEqualTypeOf<string>();
expectTypeOf(ensure('value', maybeString, isDefined())).toEqualTypeOf<string>();
expectTypeOf(ensure('value', nullableString, isDefined())).toEqualTypeOf<string>();
expectTypeOf(ensure('value', maybeNumber, isNumber())).toEqualTypeOf<number>();
expectTypeOf(ensure('value', maybeNumber, isInteger())).toEqualTypeOf<number>();

// narrows an unknown value
expectTypeOf(ensure('value', anything, isString())).toEqualTypeOf<string>();
expectTypeOf(ensure('value', anything, isNumber())).toEqualTypeOf<number>();
expectTypeOf(ensure('value', anything, isBoolean())).toEqualTypeOf<boolean>();
expectTypeOf(ensure('value', anything, isInstanceOf(Animal))).toEqualTypeOf<Animal>();
expectTypeOf(ensure('value', anything, isArray<string>())).toEqualTypeOf<string[]>();
expectTypeOf(ensure('value', anything, isFunction())).toEqualTypeOf<(...args: any[]) => any>();
expectTypeOf(ensure('value', anything, isPlainObject<{ name: string }>())).toEqualTypeOf<{ name: string }>();

// narrows with a guarantee in any of the first three predicates
expectTypeOf(ensure('value', maybeString, isDefined(), isNotBlank())).toEqualTypeOf<string>();
expectTypeOf(ensure('value', maybeString, matches(/^a/), isNotBlank())).toEqualTypeOf<string>();
expectTypeOf(ensure('value', maybeNumber, isGreaterThan(0), isInRange(0, 10), isInteger())).toEqualTypeOf<number>();

// keeps the type of a value that's already narrower than the guarantee
expectTypeOf(ensure('value', 'a' as 'a' | 'b', isOneOf('a', 'b'))).toEqualTypeOf<'a' | 'b'>();
expectTypeOf(ensure('value', someNumber, isInteger(), isInRange(0, 125))).toEqualTypeOf<number>();
expectTypeOf(ensure('value', new Animal('Fido'), isDefined())).toEqualTypeOf<Animal>();

// still infers the type of a generic predicate from the value
const dog = ensure('value', { name: 'Fido' }, property('name', isNotBlank()));
expectTypeOf(dog).toEqualTypeOf<{ name: string }>();

// doesn't narrow with a predicate that guarantees nothing about the type: matches(/.*/) passes undefined
expectTypeOf(ensure('value', maybeString, matches(/.*/))).toEqualTypeOf<string | undefined>();

// doesn't narrow with a predicate written against the one-parameter Predicate<T>, as before
expectTypeOf(ensure('value', maybeNumber, new IsEven())).toEqualTypeOf<number | undefined>();

// still accepts predicates spread from an array, as `check` does
declare const predicates: Array<Predicate<number>>;
expectTypeOf(ensure('value', someNumber, ...predicates)).toEqualTypeOf<number>();

// still refuses a predicate for a value of another type
// @ts-expect-error isGreaterThan checks numbers, not strings
ensure('value', 'abc', isGreaterThan(2));
