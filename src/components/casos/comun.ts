import type { Block, CaseContent, TreeNode } from '../../data/cases/types';
/* toma un bloque del contenido del caso por su tipo */
export const get = <K extends Block['t']>(c: CaseContent, t: K, n = 0) =>
  c.blocks.filter((b) => b.t === t)[n] as Extract<Block, { t: K }>;
/* todas las ramas de una sección del mapa, en una sola lista */
export const flat = (kids: TreeNode[]): TreeNode[] => kids.flatMap((k) => [k, ...flat(k.kids ?? [])]);
