export type Null = null;
export type NonNullJSONPrimitive = string | number | boolean;
export type JSONPrimitive = NonNullJSONPrimitive | Null;
/**
 * A property of a JSON object may be `undefined`, which `JSON.stringify` leaves out,
 * so that an interface with optional properties can extend it under `strictNullChecks`.
 */
export interface JSONObject {
    [_: string]: JSONPrimitive | JSONObject | JSONArray | undefined;
}
export interface JSONArray extends Array<JSONValue> {}          // eslint-disable-line @typescript-eslint/no-empty-object-type
export type JSONValue = JSONPrimitive | JSONObject | JSONArray;
