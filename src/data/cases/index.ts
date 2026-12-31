import type { CaseContent } from './types';
import { lookap } from './lookap';
import { magnolia } from './magnolia';
import { blackLounge } from './black-lounge';
import { planon } from './planon';
import { puente } from './puente';
import { anabella } from './anabella-pmu';
import { motion } from './motion-e-learning';

/* casos con contenido propio; el resto usa el molde genérico (caseSample) */
export const cases: Record<string, CaseContent> = {
  lookap,
  magnolia,
  'black-lounge': blackLounge,
  planon,
  puente,
  'anabella-pmu': anabella,
  'motion-e-learning': motion,
};
