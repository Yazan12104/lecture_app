/** Every native-stack header title lives here — no English literals in navigation. */
export const screenTitles = {
  auth: {
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    forgotPassword: 'نسيت كلمة المرور',
    resetPassword: 'تعيين كلمة المرور',
  },
  main: {
    subject: 'المادة',
    content: 'المحتوى',
    reader: 'القارئ',
    search: 'البحث',
    notifications: 'الإشعارات',
    unlockSubject: 'فتح المادة',
    payment: 'الدفع',
    submitTransaction: 'إرسال إيصال التحويل',
    orderSubmitted: 'تم استلام الطلب',
    order: 'الطلب',
    mySubjects: 'موادي',
    editProfile: 'تعديل الملف',
    changePassword: 'تغيير كلمة المرور',
    settings: 'الإعدادات',
    support: 'الدعم',
  },
  dev: {
    routes: 'أدوات التطوير',
    designSystem: 'نظام التصميم',
  },
} as const;

export const tabTitles = {
  home: 'الرئيسية',
  browse: 'التصفح',
  packages: 'الباقات',
  orders: 'الطلبات',
  profile: 'الملف',
} as const;
