export const NAV_GROUPS = [
  {
    label_ar: 'الأساسية',
    label_en: 'Main',
    items: [
      { id: 'home', ar: 'الرئيسية', en: 'Home', icon: 'Home' },
      { id: 'dashboard', ar: 'لوحة التحكم', en: 'Dashboard', icon: 'LayoutDashboard' },
      { id: 'projects', ar: 'إدارة المشاريع', en: 'Projects', icon: 'FolderKanban' },
      { id: 'new-site', ar: 'إنشاء موقع جديد', en: 'Create Site', icon: 'PlusCircle' }
    ]
  },
  {
    label_ar: 'بيئة التطوير',
    label_en: 'Workspace',
    items: [
      { id: 'editor', ar: 'محرر الأكواد', en: 'Code Editor', icon: 'Code2' },
      { id: 'files', ar: 'مدير الملفات', en: 'File Manager', icon: 'Files' },
      { id: 'builder', ar: 'المحرر المرئي', en: 'Visual Builder', icon: 'Blocks' },
      { id: 'preview', ar: 'معاينة واختبار', en: 'Preview & Test', icon: 'MonitorSmartphone' },
      { id: 'ai', ar: 'الذكاء الاصطناعي', en: 'AI Studio', icon: 'Sparkles' }
    ]
  },
  {
    label_ar: 'البيانات والنشر',
    label_en: 'Data & Cloud',
    items: [
      { id: 'databases', ar: 'قواعد البيانات', en: 'Databases', icon: 'Database' },
      { id: 'sites', ar: 'مواقعي المنشورة', en: 'Published Sites', icon: 'Globe' },
      { id: 'hosting', ar: 'إدارة الاستضافة', en: 'Hosting', icon: 'CloudUpload' }
    ]
  },
  {
    label_ar: 'المجتمع والنظام',
    label_en: 'Platform',
    items: [
      { id: 'templates', ar: 'مكتبة القوالب', en: 'Templates', icon: 'LayoutTemplate' },
      { id: 'marketplace', ar: 'متجر المشاريع', en: 'Marketplace', icon: 'Store' },
      { id: 'account', ar: 'حساب المستخدم', en: 'Account', icon: 'User' },
      { id: 'settings', ar: 'الإعدادات والربط', en: 'Settings', icon: 'Settings' },
      { id: 'help', ar: 'مركز المساعدة', en: 'Help Center', icon: 'HelpCircle' },
      { id: 'admin', ar: 'لوحة المشرف', en: 'Admin Panel', icon: 'ShieldCheck', adminOnly: true }
    ]
  }
];
