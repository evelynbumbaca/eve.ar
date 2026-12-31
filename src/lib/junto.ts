/* une las palabras con guion para que no se corten al cambiar de renglón ("e-learning" siempre entero) */
export const junto = (t: string) => t.replace(/-/g, '-\u2060');
