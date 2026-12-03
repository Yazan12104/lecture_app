import type { IoniconName } from '@/shared/components';
import type { ContentType } from '@/shared/types';

export type HomeSubjectCard = {
  id: string;
  title: string;
  icon: IoniconName;
  progress: number;
  access: 'open' | 'partial';
};

export const homeSubjects: HomeSubjectCard[] = [
  {
    id: 'psych-1',
    title: 'علم النفس العام',
    icon: 'bulb-outline',
    progress: 0.62,
    access: 'open',
  },
  {
    id: 'psych-3',
    title: 'علم النفس الفسيولوجي',
    icon: 'pulse-outline',
    progress: 0.28,
    access: 'open',
  },
  {
    id: 'psych-2',
    title: 'علم النفس الاجتماعي',
    icon: 'people-outline',
    progress: 0.1,
    access: 'partial',
  },
];

export const continueReading = {
  contentId: 'plan-2',
  type: 'emergency_plan' as ContentType,
  title: 'خطة الطوارئ 2',
  subject: 'علم النفس العام',
  progress: 0.55,
};

export const pendingOrder = {
  id: 'order-psych-1',
  subject: 'علم النفس العام',
};
