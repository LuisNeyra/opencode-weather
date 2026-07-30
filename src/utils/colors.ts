const reset = "\x1b[0m";
const c = (code: string) => (s: string) => `${code}${s}${reset}`;

export const cyan = c("\x1b[36m");
export const yellow = c("\x1b[33m");
export const green = c("\x1b[32m");
export const red = c("\x1b[31m");
export const magenta = c("\x1b[35m");
