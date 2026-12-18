import { describe, expect, it, vi } from 'vitest';

import { deprecated } from '../../src/objects';

/** @test {deprecated} */
describe('deprecated', () => {

    describe('when used to annotate a class', () => {
        it('logs a warning when the class is constructed', () => {
            const consoleWarn = vi.fn();

            @deprecated(undefined, consoleWarn)
            class Foo {
            }

            const foo_ = new Foo();

            expect(consoleWarn)
                .toHaveBeenCalledWith('Foo has been deprecated.');
        });

        it('can provide additional suggestion on what other class should be used instead', () => {
            const consoleWarn = vi.fn();

            @deprecated('Please use Bar instead.', consoleWarn)
            class Foo {
            }

            const foo_ = new Foo();

            expect(consoleWarn)
                .toHaveBeenCalledWith('Foo has been deprecated. Please use Bar instead.');
        });

        it('maintains the type and behaviour of the annotated class', () => {
            const consoleWarn = vi.fn();

            @deprecated('Please use Client instead.', consoleWarn)
            class Person {
                constructor(public readonly name: string) {
                }
            }

            const p = new Person('Alice');

            expect(consoleWarn)
                .toHaveBeenCalledWith('Person has been deprecated. Please use Client instead.');

            expect(p).toBeInstanceOf(Person);
            expect(p.name).toEqual('Alice');
            expect(Person.name).toEqual('Person');
        });
    });

    describe('when used to annotate a method', () => {

        it('logs a warning when the method is used', () => {
            const consoleWarn = vi.fn();

            class Person {
                @deprecated('', consoleWarn)
                greet()   { return null; }
                welcome() { return null; }
            }

            const p = new Person();
            p.greet();

            expect(consoleWarn)
                .toHaveBeenCalledWith('Person#greet has been deprecated.');
        });

        it('can provide additional suggestion on what other method should be used instead', () => {
            const consoleWarn = vi.fn();

            class Person {

                @deprecated('Please use Person#welcome instead.', consoleWarn)
                greet()   { return null; }
                welcome() { return null; }
            }

            const p = new Person();
            p.greet();

            expect(consoleWarn)
                .toHaveBeenCalledWith('Person#greet has been deprecated. Please use Person#welcome instead.');
        });

        it('maintains the behaviour of the annotated method', () => {
            const consoleWarn = vi.fn();

            class Person {
                constructor(public readonly name: string) {
                }

                @deprecated('Please use Person#welcome instead.', consoleWarn)
                greet(greeting: string) {
                    return `${ greeting }, my name is ${this.name}`;
                }
            }

            const p = new Person('Alice');

            expect(p.greet('Hi')).toEqual('Hi, my name is Alice');

            expect(consoleWarn)
                .toHaveBeenCalledWith('Person#greet has been deprecated. Please use Person#welcome instead.');
        });

        it('works with static methods', () => {
            const consoleWarn = vi.fn();

            class Person {
                @deprecated('Please use Person.create instead.', consoleWarn)
                static of(name: string) {
                    return new Person(name);
                }

                constructor(public readonly name: string) {
                }
            }

            const p = Person.of('Alice');

            expect(p.name).toEqual('Alice');
            expect(consoleWarn)
                .toHaveBeenCalledWith('Person.of has been deprecated. Please use Person.create instead.');
        });

        it('reports the class the method is declared on, even when called on a subclass', () => {
            const consoleWarn = vi.fn();

            class Person {
                @deprecated('', consoleWarn)
                greet() { return null; }
            }

            class Employee extends Person {}

            new Employee().greet();

            expect(consoleWarn)
                .toHaveBeenCalledWith('Person#greet has been deprecated.');
        });
    });

    describe('when a deprecated method is called without its object', () => {

        it('logs a warning with the method name only', () => {
            const consoleWarn = vi.fn();

            class Person {
                @deprecated('', consoleWarn)
                greet() { return 'hello'; }
            }

            const greet = new Person().greet;

            expect(greet()).toEqual('hello');
            expect(consoleWarn)
                .toHaveBeenCalledWith('greet has been deprecated.');
        });

        it('falls back to the method name when called on an unrelated object', () => {
            const consoleWarn = vi.fn();

            class Person {
                @deprecated('', consoleWarn)
                greet() { return 'hello'; }
            }

            expect(new Person().greet.call({})).toEqual('hello');
            expect(consoleWarn)
                .toHaveBeenCalledWith('greet has been deprecated.');
        });
    });

    describe('when used to wrap a function', () => {

        it('logs a warning when the function is called and maintains its behaviour', () => {
            const consoleWarn = vi.fn();

            const largest = deprecated('Please use Math.max instead.', consoleWarn)(Math.max);

            expect(largest(2, 3)).toEqual(3);
            expect(consoleWarn)
                .toHaveBeenCalledWith('max has been deprecated. Please use Math.max instead.');
        });
    });

    describe('when used incorrectly', () => {

        it('complains when applied to something other than a class or a method', () => {
            const consoleWarn = vi.fn();

            expect(() => {
                class Person {
                    // @ts-expect-error deprecated can't be applied to fields
                    @deprecated('something that does not make sense', consoleWarn)
                    name = 'Alice';
                }

                return new Person();
            }).toThrow('Only a class, method or function can be marked as deprecated. field given.');
        });

        it('complains when given something other than a function', () => {
            expect(() => deprecated('something that does not make sense')(42 as any))
                .toThrow('Only a class, method or function can be marked as deprecated. number given.');
        });
    });
});
