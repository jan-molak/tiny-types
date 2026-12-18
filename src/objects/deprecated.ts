import { Constructor } from '../types/index.js';

export type Logger = (_: string) => void;

type Class = Constructor<any>;
type Method = (this: any, ...args: any[]) => any;

// Looks up console.warn on every call, so that replacing or spying on it after the decorator is applied still works
function warn(line: string): void {
    console.warn(line);     // tslint:disable-line:no-console
}

/**
 * @desc A [standard decorator](https://github.com/tc39/proposal-decorators) to mark a class or method as deprecated
 * and make it log a warning whenever it is used.
 * It can also wrap a standalone function, e.g. `const oldFn = deprecated('Please use newFn instead')(newFn)`.
 * Please see the tests for examples of usage.
 *
 * @param {string} message - describes the alternative implementation that should be used instead
 *                  of the deprecated class, method or function
 * @param {Logger} log - a function that handles the printing of the message,
 *                  such as {@link console.warn}
 */
export function deprecated(message = '', log: Logger = warn) {
    return <T extends Class | Method>(value: T, context?: ClassDecoratorContext | ClassMethodDecoratorContext): T => {
        if (context === undefined && typeof value === 'function') {
            return deprecateFunction(message, value as Method, log) as T;
        }

        const kind: string | undefined = context && context.kind;

        switch (kind) {
            case 'class':
                return deprecateClass(message, value as Class, log) as T;
            case 'method':
                return deprecateMethod(message, value as Method, context as ClassMethodDecoratorContext, log) as T;
            default:
                throw new Error(`Only a class, method or function can be marked as deprecated. ${ kind || typeof value } given.`);
        }
    };
}

function deprecateClass(message: string, target: Class, log: Logger): Class {
    const replacement = class extends target {
        constructor(...args: any[]) {
            log(`${ target.name } has been deprecated. ${ message }`.trim());

            super(...args);
        }
    };

    Object.defineProperty(replacement, 'name', { value: target.name });

    return replacement;
}

function deprecateFunction(message: string, originalFunction: Method, log: Logger): Method {
    return function (this: any, ...args: any[]) {
        log(`${ originalFunction.name } has been deprecated. ${ message }`.trim());

        return originalFunction.apply(this, args);
    };
}

function deprecateMethod(message: string, originalMethod: Method, context: ClassMethodDecoratorContext, log: Logger): Method {
    const methodName = String(context.name);
    const separator = context.static ? '.' : '#';

    function replacement(this: any, ...args: any[]) {
        const className = declaringClassName(this, context, replacement);
        const qualifiedName = className ? `${ className }${ separator }${ methodName }` : methodName;

        log(`${ qualifiedName } has been deprecated. ${ message }`.trim());

        return originalMethod.apply(this, args);
    }

    return replacement;
}

/**
 * Standard decorators don't receive the class a method is declared on,
 * so we find it by walking the prototype chain of the receiver.
 * This reports the declaring class even when the method is called on an instance of a subclass.
 * Returns `undefined` when the method is called without a receiver, e.g. after being detached from its object.
 */
function declaringClassName(receiver: any, context: ClassMethodDecoratorContext, replacement: Method): string | undefined {
    if (receiver === undefined || receiver === null) {
        return undefined;
    }

    let owner = context.static ? receiver : Object.getPrototypeOf(receiver);

    while (owner && ! ownsMethod(owner, context.name, replacement)) {
        owner = Object.getPrototypeOf(owner);
    }

    const declaringClass = owner && (context.static ? owner : owner.constructor);

    return declaringClass ? declaringClass.name : undefined;
}

function ownsMethod(owner: object, name: string | symbol, method: Method): boolean {
    const descriptor = Object.getOwnPropertyDescriptor(owner, name);

    return descriptor !== undefined && descriptor.value === method;
}
