/**
 * SOHO FOCUS runs fully on this computer: no upstream account, plans or cloud.
 * Kept off under tests so the upstream suites still cover the hidden components.
 */
export const LOCAL_EDITION = import.meta.env.MODE !== "test";
