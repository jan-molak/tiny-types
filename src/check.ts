import { ensure } from './ensure.js';
import { deprecated } from './objects/index.js';
import { Predicate } from './predicates/index.js';

/**
 * @desc This function has been deprecated. Please use {@link ensure} instead
 * @deprecated
 */
export const check = deprecated('Please use `ensure` instead.')(
    function check<T>(name: string, value: T, ...predicates: Array<Predicate<T>>): T {
        return ensure(name, value, ...predicates);
    },
);
