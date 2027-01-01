/**
 * Type-level specs for the JSON types, checked by `npm run test:types` rather than run by Vitest:
 * each declaration compiles only if the types accept it, and each `@ts-expect-error` only if they refuse it.
 */
import { expectTypeOf } from 'vitest';

import { JSONArray, JSONObject, JSONValue } from '../../src/index.js';

// an interface with an optional property extends JSONObject, under strictNullChecks,
// since JSON.stringify leaves out a property whose value is undefined
export interface SerialisedOutcome extends JSONObject {
    code: number;
    error?: string;
}

const withoutError: SerialisedOutcome = { code: 0 };
const withError: SerialisedOutcome = { code: 1, error: 'Error: boom' };
expectTypeOf(withoutError).toExtend<JSONObject>();
expectTypeOf(withError).toExtend<JSONValue>();

// an object literal with a property that's undefined is a JSONObject
const explicitlyUndefined: JSONObject = { name: undefined };

// nested objects may have optional properties too
interface SerialisedScene extends JSONObject {
    name: string;
    outcome: SerialisedOutcome;
    tags?: JSONArray;
}
const scene: SerialisedScene = { name: 'Checkout', outcome: { code: 0 } };

// a property read from a JSONObject might be missing
declare const json: JSONObject;
expectTypeOf(json.anything).toEqualTypeOf<JSONValue | undefined>();

// JSON.stringify turns undefined in an array into null, so an array still can't hold undefined
// @ts-expect-error undefined isn't a JSONValue
const arrayWithUndefined: JSONArray = [ 1, undefined ];

// undefined on its own still isn't a JSONValue
// @ts-expect-error undefined isn't a JSONValue
const undefinedValue: JSONValue = undefined;

// a value JSON can't represent is still refused
// @ts-expect-error a function isn't a JSON value
const withFunction: JSONObject = { onClick: () => void 0 };

export { arrayWithUndefined, explicitlyUndefined, scene, undefinedValue, withError, withFunction, withoutError };
