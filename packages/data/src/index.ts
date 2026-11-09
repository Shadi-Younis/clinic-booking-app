/**
 * @clinic/data — import ports and errors from here. Backends are imported from
 * their own entry points (`@clinic/data/memory`, `@clinic/data/firebase`) so an
 * app that runs the demo never bundles the Firebase SDK, and vice versa.
 */
export * from './errors';
export * from './ports';
