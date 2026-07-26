/**
 * Shared helpers reused across my-pi extensions.
 * Consumed via the `@my-pi/utils` workspace package.
 */
export function greet(name: string): string {
  return `Hello, ${name}! (from my-pi)`;
}
