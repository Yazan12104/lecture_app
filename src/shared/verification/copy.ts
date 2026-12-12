import type { IoniconName } from '@/shared/components';

export type PendingVariant = 'home' | 'browse' | 'packages' | 'orders';

type Explainer = {
  title: string;
  items: readonly { icon: IoniconName; text: string }[];
};

export const verificationCopy = {
  title: 'حسابك قيد المراجعة',
  body: 'تم إنشاء حسابك بنجاح. يرجى الانتظار حتى يقوم المسؤول بتأكيد حسابك.',
  hint: 'اضغط تحديث بعد أن يتم تأكيد حسابك، أو اسحب الصفحة للأسفل.',
  refresh: 'تحديث الحالة',
  refreshing: 'جارٍ التحقق…',
  activating: 'تم تأكيد حسابك! جارٍ تجهيز المحتوى…',
  greeting: (name: string) => `مرحباً، ${name}`,
  homeSubtitle: 'حسابك بانتظار التأكيد',
  tabSubtitle: 'سيظهر المحتوى هنا بعد تأكيد حسابك',
  errors: {
    network: 'تعذّر الاتصال بالخدمة. تحقّق من اتصالك ثم حاول مرة أخرى.',
    rateLimited: 'طلبات كثيرة خلال وقت قصير. انتظر قليلاً ثم حاول مرة أخرى.',
    generic: 'تعذّر التحقق من حالة الحساب. حاول مرة أخرى.',
  },
  explainers: {
    home: {
      title: 'ماذا ستجد في الرئيسية؟',
      items: [
        { icon: 'play-circle-outline', text: 'تابع من حيث توقفت في آخر ملف قرأته.' },
        { icon: 'library-outline', text: 'موادك وتقدّمك في كل مادة.' },
        { icon: 'receipt-outline', text: 'حالة طلباتك واختصارات سريعة للتصفح.' },
      ],
    },
    browse: {
      title: 'ماذا ستجد في التصفح؟',
      items: [
        { icon: 'school-outline', text: 'السنوات والفصول الدراسية مرتّبة.' },
        { icon: 'document-text-outline', text: 'ملخصات وخطط طوارئ لكل مادة.' },
        { icon: 'help-circle-outline', text: 'امتحانات سابقة وبنوك أسئلة للتدرّب.' },
      ],
    },
    packages: {
      title: 'ماذا ستجد في الباقات؟',
      items: [
        { icon: 'pricetags-outline', text: 'باقات تفتح لك مواد كاملة بسعر أوفر.' },
        { icon: 'list-outline', text: 'تفاصيل ما تتضمنه كل باقة.' },
        { icon: 'card-outline', text: 'خطوات الدفع والاشتراك.' },
      ],
    },
    orders: {
      title: 'ماذا ستجد في الطلبات؟',
      items: [
        { icon: 'receipt-outline', text: 'طلبات الدفع التي أرسلتها وحالة كل طلب.' },
        { icon: 'checkmark-done-outline', text: 'تأكيد الدفع وفتح المادة لك.' },
        { icon: 'time-outline', text: 'سجلّ عملياتك السابقة.' },
      ],
    },
  } satisfies Record<PendingVariant, Explainer>,
} as const;
