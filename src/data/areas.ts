import type { L } from '../i18n/lang';
import type { IconName } from '../lib/icons';
import type { VideoKey } from './videos';
import raw from './legacy/areas.json';

export interface Module {
  id: string;
  /** Product name; not translated. */
  name: string;
  desc: L;
  icon: IconName;
  details: L<string[]> | null;
  img: string | null;
  /** Page key with more detail (e.g. 'school'), if any. */
  link: string | null;
  video: VideoKey | null;
}

export interface Area { key: string; name: L; color: string; icon: IconName; img: string; lead: L; modules: Module[] }

/** The six module areas and their 42 modules (exported from build.py by scripts/export-legacy.py). */
export const AREAS = raw as unknown as Area[];

export const areaHref = (a: Area) => `modules-${a.key}`;

/** A module "has a showcase" when it gets its own image/video section on its area page. */
export const hasShowcase = (m: Module) => Boolean((m.details && m.img) || m.video);
