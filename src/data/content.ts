// Typed views over the content exported from build.py (scripts/export-legacy.py).
import type { L } from '../i18n/lang';
import type { IconName } from '../lib/icons';
import services from './legacy/services.json';
import comm from './legacy/comm.json';
import features from './legacy/features.json';
import forms from './legacy/forms.json';
import legal from './legacy/legal.json';

export interface Service { title: L; bullets: L<string[]>; subs: { title: L; text: L }[] }
export interface FeatureGroup { title: L; items: { img: string; title: L; text: L }[] }
export interface CommTile { img: string; label: L }
export interface Interest { icon: IconName; title: L; desc: L }
export type LegalBlock = { t: 'h3' | 'h5' | 'p' | 'li'; en: string; ar?: string };

export const SERVICES = services as Service[];
export const COMM_TILES = comm as CommTile[];
export const FEATURE_GROUPS = features as FeatureGroup[];
export const INTERESTS = forms.interests as Interest[];
export const COUNTRIES = forms.countries as L[];
export const LEGAL = legal as { terms: LegalBlock[]; privacy: LegalBlock[] };
