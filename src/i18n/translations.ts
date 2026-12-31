import type { LanguageCode, RevisionStage, RevisionStatus, TrendDirection } from '../types/learnPocket';

export interface Translations {
  appName: string;
  tagline: string;
  nav: {
    dashboard: string;
    subjects: string;
    reminders: string;
    pdfExport: string;
    settings: string;
  };
  languages: Record<LanguageCode, string>;
  header: {
    studentLabel: string;
    termLabel: string;
    subjectLabel: string;
    pageLabel: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    dueCount: string;
    overdueCount: string;
    weakCount: string;
    masteredCount: string;
    emptyQueue: string;
    reviewNow: string;
    overdueBadge: string;
    dueTodayBadge: string;
    weakBadge: string;
    lastScore: string;
    noScoreYet: string;
    filterAllSubjects: string;
  };
  subject: {
    selectSubject: string;
    newSubject: string;
    subjectNamePlaceholder: string;
    createSheet: string;
    addItem: string;
    itemTitle: string;
    itemChapter: string;
    itemNotes: string;
    itemDate: string;
    subItemsLabel: string;
    addSubItemPlaceholder: string;
    addSubItemBtn: string;
    saveItem: string;
    cancel: string;
    averageScore: string;
    itemsCount: string;
    stage: string;
    nextDate: string;
    status: string;
    trend: string;
    history: string;
    actions: string;
    moveUp: string;
    moveDown: string;
    deleteItem: string;
    reviewBtn: string;
    exportPdfBtn: string;
    sheetLanguage: string;
    noItems: string;
    strictRuleNote: string;
  };
  reviewModal: {
    title: string;
    currentStage: string;
    scoreLabel: string;
    hesitationLabel: string;
    commentLabel: string;
    commentPlaceholder: string;
    previewTitle: string;
    reviewDateLabel: string;
    previewNextStage: string;
    previewNextDate: string;
    ruleReset: string;
    ruleStandard: string;
    ruleConsolidated: string;
    confirmBtn: string;
  };
  reminders: {
    title: string;
    subtitle: string;
    ruleSettings: string;
    enabled: string;
    digestTime: string;
    channel: string;
    channels: {
      local: string;
      sms: string;
      email: string;
    };
    generatedMessages: string;
    copyMessage: string;
    copied: string;
    sendTestNotification: string;
    scheduleDigest: string;
    permissionDenied: string;
    permissionUnsupported: string;
    logsTitle: string;
    noLogs: string;
    templatesTitle: string;
  };
  pdf: {
    title: string;
    subtitle: string;
    selectSheet: string;
    exportLanguage: string;
    compactMode: string;
    splitLot2: string;
    lot1: string;
    lot2: string;
    overflowWarning: string;
    capacityStatus: string;
    downloadPdf: string;
    printDuplex: string;
    generating: string;
    page1Title: string;
    page2Title: string;
    protocolTitle: string;
    protocolText: string;
    legendTitle: string;
    legendLow: string;
    legendMid: string;
    legendHigh: string;
    duplexTitle: string;
    duplexText: string;
    colIndex: string;
    colNotion: string;
    colChapter: string;
    colStage: string;
    colScore: string;
    colNextDate: string;
    colObs: string;
    continuedOnPage2: string;
    continuationFromPage1: string;
  };
  profile: {
    title: string;
    fullName: string;
    term: string;
    defaultLanguage: string;
    save: string;
    saved: string;
    resetDemo: string;
  };
  statuses: Record<RevisionStatus, string>;
  trends: Record<TrendDirection, string>;
  stages: Record<RevisionStage, string>;
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  fr: {
    appName: 'LearnPocket',
    tagline: 'Répétition espacée & Rappel actif par matière',
    nav: {
      dashboard: 'À réviser',
      subjects: 'Fiches Matières',
      reminders: 'Rappels',
      pdfExport: 'Export PDF (2 p.)',
      settings: 'Profil',
    },
    languages: {
      fr: 'Français (LTR)',
      en: 'English (LTR)',
      ar: 'العربية (RTL)',
    },
    header: {
      studentLabel: "Nom de l'élève",
      termLabel: 'Trimestre',
      subjectLabel: 'Matière',
      pageLabel: 'Page',
    },
    dashboard: {
      title: 'À réviser aujourd’hui',
      subtitle: 'File triée par urgence : retards, échéances du jour et scores faibles (< 6/10).',
      dueCount: 'Échéances du jour',
      overdueCount: 'En retard',
      weakCount: 'Scores < 6',
      masteredCount: 'Maîtrisées',
      emptyQueue: 'Aucune notion urgente aujourd’hui. Excellent rythme !',
      reviewNow: 'Évaluer (1–10)',
      overdueBadge: 'Retard',
      dueTodayBadge: "Aujourd'hui",
      weakBadge: 'Fragile (< 6)',
      lastScore: 'Dernier score',
      noScoreYet: 'Première révision (J0)',
      filterAllSubjects: 'Toutes les matières',
    },
    subject: {
      selectSubject: 'Matière active',
      newSubject: 'Nouvelle matière',
      subjectNamePlaceholder: 'Ex. : Physique-Chimie',
      createSheet: 'Créer la fiche',
      addItem: 'Planifier (J0 → J+60)',
      itemTitle: 'Thème / Notion',
      itemChapter: 'Chapitre / Unité',
      itemNotes: 'Difficultés / Indices de rappel',
      itemDate: 'Date de départ (J0)',
      subItemsLabel: 'Sous-items',
      addSubItemPlaceholder: 'Ajouter un sous-item...',
      addSubItemBtn: '+ Sous-item',
      saveItem: 'Enregistrer',
      cancel: 'Annuler',
      averageScore: 'Moyenne matière',
      itemsCount: 'Notions',
      stage: 'Palier',
      nextDate: 'Prochaine date',
      status: 'Statut',
      trend: 'Tendance',
      history: 'Historique /10',
      actions: 'Actions',
      moveUp: 'Monter',
      moveDown: 'Descendre',
      deleteItem: 'Supprimer',
      reviewBtn: 'Noter /10',
      exportPdfBtn: 'PDF 2 pages',
      sheetLanguage: 'Langue de la fiche',
      noItems: 'Aucune notion dans cette fiche. Ajoutez votre premier item ci-dessus.',
      strictRuleNote: '1 fiche = 1 matière — Tableau optimisé pour la notion et les observations.',
    },
    reviewModal: {
      title: 'Saisie rapide de révision',
      currentStage: 'Palier en cours',
      scoreLabel: 'Évaluation de maîtrise (1 à 10)',
      hesitationLabel: 'Hésitation importante (retour automatique à J+1)',
      commentLabel: 'Difficultés rencontrées / Observations',
      commentPlaceholder: 'Ex. : formule oubliée, confusion sur un théorème, erreur de calcul...',
      previewTitle: 'Aperçu de la prochaine échéance',
      reviewDateLabel: 'Date de révision',
      previewNextStage: 'Prochain palier',
      previewNextDate: 'Prochaine date (modifiable)',
      ruleReset: 'Score < 6 ou hésitation → Retour à J+1 (1 jour)',
      ruleStandard: 'Score 6–7 → Palier suivant standard',
      ruleConsolidated: 'Score ≥ 8 → Consolidation (intervalle doublé)',
      confirmBtn: 'Valider la révision',
    },
    reminders: {
      title: 'Centre de rappels & messages',
      subtitle: 'Générez des rappels prêts à copier/envoyer en FR, EN et AR, et programmez les notifications locales.',
      ruleSettings: 'Règle de rappel quotidien',
      enabled: 'Activer les rappels',
      digestTime: 'Heure du résumé',
      channel: 'Canal cible',
      channels: {
        local: 'Notification locale (PWA)',
        sms: 'Modèle SMS',
        email: 'Modèle E-mail',
      },
      generatedMessages: 'Messages prêts à envoyer (par matière)',
      copyMessage: 'Copier',
      copied: 'Copié !',
      sendTestNotification: 'Tester notification locale',
      scheduleDigest: 'Journaliser le rappel',
      permissionDenied: 'Permission de notification refusée dans le navigateur.',
      permissionUnsupported: 'Notifications non supportées sur ce navigateur.',
      logsTitle: 'Historique des rappels planifiés',
      noLogs: 'Aucun rappel planifié pour le moment.',
      templatesTitle: 'Modèles personnalisables (FR / EN / AR)',
    },
    pdf: {
      title: 'Générateur PDF strict 2 pages (Recto-Verso)',
      subtitle: 'Format paysage A4, en-tête en haut à droite, contrôle strict de capacité sur 2 pages.',
      selectSheet: 'Fiche matière à exporter',
      exportLanguage: 'Langue du PDF',
      compactMode: 'Compacter (jusqu’à 25 notions)',
      splitLot2: 'Afficher Lot 2',
      lot1: 'Lot 1 (Pages 1–2)',
      lot2: 'Lot 2 (Suite)',
      overflowWarning: 'Dépassement de capacité sur 2 pages : activez « Compacter » ou scindez en Lot 2.',
      capacityStatus: 'Capacité utilisée',
      downloadPdf: 'Télécharger PDF',
      printDuplex: 'Imprimer (Recto-Verso)',
      generating: 'Génération PDF...',
      page1Title: 'Page 1 / 2 — Recto',
      page2Title: 'Page 2 / 2 — Verso',
      protocolTitle: 'Protocole de révision active',
      protocolText:
        'Paliers : J0 → J+1 → J+3 → J+7 → J+14 → J+30 → J+60. Rappel actif sans support, puis note /10 : < 6 retour J+1 ; 6–7 palier suivant ; ≥ 8 intervalle doublé.',
      legendTitle: 'Légende des scores (1–10)',
      legendLow: '1–5 : Fragile / Hésitation → Retour J+1',
      legendMid: '6–7 : Acquis partiel → Palier suivant',
      legendHigh: '8–10 : Maîtrisé → Intervalle doublé',
      duplexTitle: 'Consignes d’impression recto-verso',
      duplexText:
        'Imprimer en A4 Paysage, option Recto-Verso activée avec « Retournement sur bords courts » (Flip on short edge) pour conserver le sens de lecture.',
      colIndex: '#',
      colNotion: 'Notion / Item',
      colChapter: 'Chapitre',
      colStage: 'Palier',
      colScore: 'Score /10',
      colNextDate: 'Échéance',
      colObs: 'Observations',
      continuedOnPage2: 'Suite des notions au verso (Page 2/2) →',
      continuationFromPage1: '← Suite du recto (Page 1/2)',
    },
    profile: {
      title: 'Profil élève & Paramètres',
      fullName: "Nom complet de l'élève",
      term: 'Trimestre / Période',
      defaultLanguage: 'Langue par défaut',
      save: 'Mettre à jour',
      saved: 'Enregistré',
      resetDemo: 'Réinitialiser les données de démo',
    },
    statuses: {
      due: 'À réviser',
      upcoming: 'Planifié',
      mastered: 'Maîtrisé',
      reset: 'Reprise J+1',
    },
    trends: {
      progression: 'Progression',
      stagnation: 'Stagnation',
      relapse: 'Rechute',
      new: 'Nouveau',
    },
    stages: {
      J0: 'J0',
      'J+1': 'J+1',
      'J+3': 'J+3',
      'J+7': 'J+7',
      'J+14': 'J+14',
      'J+30': 'J+30',
      'J+60': 'J+60',
    },
  },
  en: {
    appName: 'LearnPocket',
    tagline: 'Spaced repetition & active recall by subject',
    nav: {
      dashboard: 'Due Today',
      subjects: 'Subject Sheets',
      reminders: 'Reminders',
      pdfExport: '2-Page PDF',
      settings: 'Profile',
    },
    languages: {
      fr: 'Français (LTR)',
      en: 'English (LTR)',
      ar: 'العربية (RTL)',
    },
    header: {
      studentLabel: 'Student Name',
      termLabel: 'Term',
      subjectLabel: 'Subject',
      pageLabel: 'Page',
    },
    dashboard: {
      title: 'Due for Review Today',
      subtitle: 'Sorted by urgency: overdue items, due today, and low scores (< 6/10).',
      dueCount: 'Due Today',
      overdueCount: 'Overdue',
      weakCount: 'Scores < 6',
      masteredCount: 'Mastered',
      emptyQueue: 'No urgent topics due today. Great consistency!',
      reviewNow: 'Score (1–10)',
      overdueBadge: 'Overdue',
      dueTodayBadge: 'Today',
      weakBadge: 'Weak (< 6)',
      lastScore: 'Last score',
      noScoreYet: 'First review (D0)',
      filterAllSubjects: 'All subjects',
    },
    subject: {
      selectSubject: 'Active subject',
      newSubject: 'New subject',
      subjectNamePlaceholder: 'e.g., Physics & Chemistry',
      createSheet: 'Create sheet',
      addItem: 'Add topic',
      itemTitle: 'Topic / Item',
      itemChapter: 'Chapter / Unit',
      itemNotes: 'Observations / Recall cues',
      itemDate: 'Due date',
      subItemsLabel: 'Sub-items',
      addSubItemPlaceholder: 'Add a sub-item...',
      addSubItemBtn: '+ Sub-item',
      saveItem: 'Save',
      cancel: 'Cancel',
      averageScore: 'Subject average',
      itemsCount: 'Topics',
      stage: 'Stage',
      nextDate: 'Next date',
      status: 'Status',
      trend: 'Trend',
      history: 'History /10',
      actions: 'Actions',
      moveUp: 'Move up',
      moveDown: 'Move down',
      deleteItem: 'Delete',
      reviewBtn: 'Score /10',
      exportPdfBtn: '2-Page PDF',
      sheetLanguage: 'Sheet language',
      noItems: 'No topics in this sheet yet. Add your first item above.',
      strictRuleNote: '1 sheet = 1 subject — Table maximized for Topic and Observations.',
    },
    reviewModal: {
      title: 'Quick Review Entry',
      currentStage: 'Current stage',
      scoreLabel: 'Mastery score (1 to 10)',
      hesitationLabel: 'Significant hesitation (auto-reset to J+1)',
      commentLabel: 'Short observation',
      commentPlaceholder: 'Key blocker, forgotten formula, example to retry...',
      previewTitle: 'Next review preview',
      reviewDateLabel: 'Review date',
      previewNextStage: 'Next stage',
      previewNextDate: 'Next date (editable)',
      ruleReset: 'Score < 6 or hesitation → Reset to J+1 (1 day)',
      ruleStandard: 'Score 6–7 → Standard next stage',
      ruleConsolidated: 'Score ≥ 8 → Consolidated (doubled interval)',
      confirmBtn: 'Save review',
    },
    reminders: {
      title: 'Reminders & Messages Center',
      subtitle: 'Generate ready-to-send reminders in FR, EN, and AR, and schedule local notifications.',
      ruleSettings: 'Daily reminder rule',
      enabled: 'Enable reminders',
      digestTime: 'Digest time',
      channel: 'Target channel',
      channels: {
        local: 'Local notification (PWA)',
        sms: 'SMS template',
        email: 'Email template',
      },
      generatedMessages: 'Ready-to-send messages (by subject)',
      copyMessage: 'Copy',
      copied: 'Copied!',
      sendTestNotification: 'Test local notification',
      scheduleDigest: 'Log reminder',
      permissionDenied: 'Notification permission denied in browser.',
      permissionUnsupported: 'Notifications are not supported in this browser.',
      logsTitle: 'Scheduled reminder log',
      noLogs: 'No reminders logged yet.',
      templatesTitle: 'Customizable templates (FR / EN / AR)',
    },
    pdf: {
      title: 'Strict 2-Page Duplex PDF Generator',
      subtitle: 'A4 Landscape, top-right header on both pages, automatic 2-page capacity check.',
      selectSheet: 'Subject sheet to export',
      exportLanguage: 'PDF language',
      compactMode: 'Compact mode (up to 25 items)',
      splitLot2: 'Show Batch 2',
      lot1: 'Batch 1 (Pages 1–2)',
      lot2: 'Batch 2 (Continuation)',
      overflowWarning: 'Exceeds 2-page limit: enable "Compact mode" or split into Batch 2.',
      capacityStatus: 'Capacity used',
      downloadPdf: 'Download PDF',
      printDuplex: 'Print (Duplex)',
      generating: 'Generating PDF...',
      page1Title: 'Page 1 / 2 — Front',
      page2Title: 'Page 2 / 2 — Back',
      protocolTitle: 'Active Recall Protocol',
      protocolText:
        'Stages: J0 → J+1 → J+3 → J+7 → J+14 → J+30 → J+60. Recall without notes, then score /10: < 6 reset J+1; 6–7 next stage; ≥ 8 doubled interval.',
      legendTitle: 'Score Legend (1–10)',
      legendLow: '1–5: Fragile / Hesitation → Reset J+1',
      legendMid: '6–7: Partial mastery → Next stage',
      legendHigh: '8–10: Mastered → Doubled interval',
      duplexTitle: 'Duplex Printing Instructions',
      duplexText:
        'Print in A4 Landscape with Two-Sided printing set to "Flip on short edge" so both sides align properly.',
      colIndex: '#',
      colNotion: 'Topic / Item',
      colChapter: 'Chapter',
      colStage: 'Stage',
      colScore: 'Score /10',
      colNextDate: 'Due Date',
      colObs: 'Observations',
      continuedOnPage2: 'Continued on back (Page 2/2) →',
      continuationFromPage1: '← Continued from front (Page 1/2)',
    },
    profile: {
      title: 'Student Profile & Settings',
      fullName: 'Student full name',
      term: 'Term / Semester',
      defaultLanguage: 'Default language',
      save: 'Save changes',
      saved: 'Saved',
      resetDemo: 'Reset demo dataset',
    },
    statuses: {
      due: 'Due',
      upcoming: 'Upcoming',
      mastered: 'Mastered',
      reset: 'Reset J+1',
    },
    trends: {
      progression: 'Improving',
      stagnation: 'Steady',
      relapse: 'Relapse',
      new: 'New',
    },
    stages: {
      J0: 'D0',
      'J+1': 'D+1',
      'J+3': 'D+3',
      'J+7': 'D+7',
      'J+14': 'D+14',
      'J+30': 'D+30',
      'J+60': 'D+60',
    },
  },
  ar: {
    appName: 'LearnPocket',
    tagline: 'التكرار المتباعد والاسترجاع النشط حسب المادة',
    nav: {
      dashboard: 'للمراجعة اليوم',
      subjects: 'جذاذات المواد',
      reminders: 'التذكيرات',
      pdfExport: 'تصدير PDF (صفحتان)',
      settings: 'الملف الشخصي',
    },
    languages: {
      fr: 'Français (LTR)',
      en: 'English (LTR)',
      ar: 'العربية (RTL)',
    },
    header: {
      studentLabel: 'اسم التلميذ(ة)',
      termLabel: 'الفصل الدراسي',
      subjectLabel: 'المادة',
      pageLabel: 'الصفحة',
    },
    dashboard: {
      title: 'المفاهيم المستحقة للمراجعة اليوم',
      subtitle: 'مرتبة حسب الأولوية: المتأخرة، مستحقات اليوم، والنقط الضعيفة (< 6/10).',
      dueCount: 'مستحقة اليوم',
      overdueCount: 'متأخرة',
      weakCount: 'نقط < 6',
      masteredCount: 'متقنة',
      emptyQueue: 'لا توجد مفاهيم مستعجلة اليوم. استمر بهذا الإيقاع!',
      reviewNow: 'تقييم (1–10)',
      overdueBadge: 'متأخر',
      dueTodayBadge: 'اليوم',
      weakBadge: 'ضعيف (< 6)',
      lastScore: 'آخر نقطة',
      noScoreYet: 'المراجعة الأولى (J0)',
      filterAllSubjects: 'جميع المواد',
    },
    subject: {
      selectSubject: 'المادة النشطة',
      newSubject: 'مادة جديدة',
      subjectNamePlaceholder: 'مثال: علوم الحياة والأرض',
      createSheet: 'إنشاء الجذاذة',
      addItem: 'إضافة مفهوم',
      itemTitle: 'المفهوم / العنصر',
      itemChapter: 'المحور / الدرس',
      itemNotes: 'ملاحظات / مفاتيح التذكر',
      itemDate: 'التاريخ المبرمج',
      subItemsLabel: 'عناصر فرعية',
      addSubItemPlaceholder: 'إضافة عنصر فرعي...',
      addSubItemBtn: '+ عنصر فرعي',
      saveItem: 'حفظ',
      cancel: 'إلغاء',
      averageScore: 'معدل المادة',
      itemsCount: 'المفاهيم',
      stage: 'المرحلة',
      nextDate: 'الموعد القادم',
      status: 'الحالة',
      trend: 'المنحى',
      history: 'السجل /10',
      actions: 'إجراءات',
      moveUp: 'أعلى',
      moveDown: 'أسفل',
      deleteItem: 'حذف',
      reviewBtn: 'تنقيط /10',
      exportPdfBtn: 'PDF صفحتان',
      sheetLanguage: 'لغة الجذاذة',
      noItems: 'لا توجد مفاهيم في هذه الجذاذة بعد. أضف أول عنصر أعلاه.',
      strictRuleNote: 'جذاذة واحدة = مادة واحدة — جدول مخصص لتوسيع خانة المفهوم والملاحظات.',
    },
    reviewModal: {
      title: 'إدخال سريع للمراجعة',
      currentStage: 'المرحلة الحالية',
      scoreLabel: 'تقييم الإتقان (من 1 إلى 10)',
      hesitationLabel: 'تردد ملحوظ (العودة تلقائياً إلى J+1)',
      commentLabel: 'ملاحظة قصيرة',
      commentPlaceholder: 'نقطة صعوبة، قاعدة منسية، تمرين للإعادة...',
      previewTitle: 'معاينة الموعد القادم',
      reviewDateLabel: 'تاريخ المراجعة',
      previewNextStage: 'المرحلة القادمة',
      previewNextDate: 'التاريخ القادم (قابل للتعديل)',
      ruleReset: 'نقطة < 6 أو تردد ← العودة إلى J+1 (يوم واحد)',
      ruleStandard: 'نقطة 6–7 ← المرحلة الموالية القياسية',
      ruleConsolidated: 'نقطة ≥ 8 ← تثبيت ومضاعفة الفاصل الزمني',
      confirmBtn: 'تأكيد المراجعة',
    },
    reminders: {
      title: 'مركز التذكيرات والرسائل',
      subtitle: 'توليد رسائل تذكير جاهزة للنسخ والإرسال بالفرنسية والإنجليزية والعربية، وبرمجة التنبيهات المحلية.',
      ruleSettings: 'قاعدة التذكير اليومي',
      enabled: 'تفعيل التذكيرات',
      digestTime: 'توقيت الملخص',
      channel: 'القناة المستهدفة',
      channels: {
        local: 'إشعار محلي (PWA)',
        sms: 'نموذج SMS',
        email: 'نموذج البريد الإلكتروني',
      },
      generatedMessages: 'رسائل جاهزة للإرسال (حسب المادة)',
      copyMessage: 'نسخ',
      copied: 'تم النسخ!',
      sendTestNotification: 'تجربة إشعار محلي',
      scheduleDigest: 'تسجيل التذكير',
      permissionDenied: 'تم رفض إذن الإشعارات في المتصفح.',
      permissionUnsupported: 'الإشعارات غير مدعومة في هذا المتصفح.',
      logsTitle: 'سجل التذكيرات المبرمجة',
      noLogs: 'لا توجد تذكيرات مسجلة بعد.',
      templatesTitle: 'قوالب قابلة للتخصيص (FR / EN / AR)',
    },
    pdf: {
      title: 'مولد PDF صارم على صفحتين (وجه وظهر)',
      subtitle: 'تنسيق أفقي A4، ترويسة أعلى اليمين في كل صفحة، ومراقبة تلقائية لسعة الصفحتين.',
      selectSheet: 'اختر جذاذة المادة للتصدير',
      exportLanguage: 'لغة ملف PDF',
      compactMode: 'وضع مضغوط (حتى 25 مفهوماً)',
      splitLot2: 'عرض الدفعة 2',
      lot1: 'الدفعة 1 (صفحة 1–2)',
      lot2: 'الدفعة 2 (التتمة)',
      overflowWarning: 'تجاوز سعة الصفحتين: فعّل «الوضع المضغوط» أو قسّم إلى الدفعة 2.',
      capacityStatus: 'السعة المستعملة',
      downloadPdf: 'تحميل PDF',
      printDuplex: 'طباعة (وجه وظهر)',
      generating: 'جارٍ إنشاء PDF...',
      page1Title: 'الصفحة 1 / 2 — الوجه',
      page2Title: 'الصفحة 2 / 2 — الظهر',
      protocolTitle: 'بروتوكول المراجعة النشطة',
      protocolText:
        'المراحل: J0 ← J+1 ← J+3 ← J+7 ← J+14 ← J+30 ← J+60. استرجاع نشط دون ملخص ثم تنقيط /10: أقل من 6 عودة لـ J+1؛ 6–7 المرحلة الموالية؛ 8 فأكثر مضاعفة المدة.',
      legendTitle: 'دليل النقط (1–10)',
      legendLow: '1–5: هش / تردد ← العودة إلى J+1',
      legendMid: '6–7: تمكن جزئي ← المرحلة الموالية',
      legendHigh: '8–10: إتقان ← مضاعفة الفاصل الزمني',
      duplexTitle: 'تعليمات الطباعة على الوجهين',
      duplexText:
        'الطباعة بصيغة A4 أفقي، مع تفعيل خيار الوجهين واختيار «القلب على الحافة القصيرة» (Flip on short edge) للحفاظ على اتجاه القراءة.',
      colIndex: '#',
      colNotion: 'المفهوم / العنصر',
      colChapter: 'المحور',
      colStage: 'المرحلة',
      colScore: 'النقطة /10',
      colNextDate: 'الموعد',
      colObs: 'ملاحظات',
      continuedOnPage2: '← تتمة المفاهيم في الظهر (الصفحة 2/2)',
      continuationFromPage1: 'تتمة من الوجه (الصفحة 1/2) →',
    },
    profile: {
      title: 'ملف التلميذ(ة) والإعدادات',
      fullName: 'الاسم الكامل للتلميذ(ة)',
      term: 'الفصل الدراسي',
      defaultLanguage: 'اللغة الافتراضية',
      save: 'حفظ التغييرات',
      saved: 'تم الحفظ',
      resetDemo: 'إعادة تعيين بيانات التجربة',
    },
    statuses: {
      due: 'للمراجعة',
      upcoming: 'مجدول',
      mastered: 'متقن',
      reset: 'إعادة J+1',
    },
    trends: {
      progression: 'تقدم',
      stagnation: 'استقرار',
      relapse: 'تراجع',
      new: 'جديد',
    },
    stages: {
      J0: 'J0',
      'J+1': 'J+1',
      'J+3': 'J+3',
      'J+7': 'J+7',
      'J+14': 'J+14',
      'J+30': 'J+30',
      'J+60': 'J+60',
    },
  },
};
