import { SurveyTemplate } from '@/types/surveyTemplate';

export const surveyTemplates: SurveyTemplate[] = [
  {
    id: 'who5-wellbeing',
    name: 'WHO-5 Well-being Index',
    name_ar: 'مؤشر منظمة الصحة العالمية للرفاهية (WHO-5)',
    description: 'A short self-reported measure of current mental well-being. The scale has been validated for measuring well-being in primary care and has been used in many research studies.',
    description_ar: 'مقياس قصير للإبلاغ الذاتي عن الرفاهية النفسية الحالية. تم التحقق من المقياس لقياس الرفاهية في الرعاية الأولية.',
    category: 'health',
    tags: ['mental health', 'well-being', 'WHO', 'validated', 'standard'],
    source: 'WHO Regional Office for Europe',
    estimated_time: 3,
    icon: '🧠',
    questions: [
      {
        question_text: 'Over the last 2 weeks: I have felt cheerful and in good spirits',
        question_text_ar: 'خلال الأسبوعين الماضيين: شعرت بالبهجة والمعنويات الجيدة',
        question_type: 'likert_scale',
        options: ['At no time', 'Some of the time', 'Less than half the time', 'More than half the time', 'Most of the time', 'All of the time'],
        options_ar: ['لم أشعر أبداً', 'بعض الوقت', 'أقل من نصف الوقت', 'أكثر من نصف الوقت', 'معظم الوقت', 'طوال الوقت'],
        is_required: true,
        metadata: { score_values: [0, 1, 2, 3, 4, 5] }
      },
      {
        question_text: 'Over the last 2 weeks: I have felt calm and relaxed',
        question_text_ar: 'خلال الأسبوعين الماضيين: شعرت بالهدوء والاسترخاء',
        question_type: 'likert_scale',
        options: ['At no time', 'Some of the time', 'Less than half the time', 'More than half the time', 'Most of the time', 'All of the time'],
        options_ar: ['لم أشعر أبداً', 'بعض الوقت', 'أقل من نصف الوقت', 'أكثر من نصف الوقت', 'معظم الوقت', 'طوال الوقت'],
        is_required: true,
        metadata: { score_values: [0, 1, 2, 3, 4, 5] }
      },
      {
        question_text: 'Over the last 2 weeks: I have felt active and vigorous',
        question_text_ar: 'خلال الأسبوعين الماضيين: شعرت بالنشاط والحيوية',
        question_type: 'likert_scale',
        options: ['At no time', 'Some of the time', 'Less than half the time', 'More than half the time', 'Most of the time', 'All of the time'],
        options_ar: ['لم أشعر أبداً', 'بعض الوقت', 'أقل من نصف الوقت', 'أكثر من نصف الوقت', 'معظم الوقت', 'طوال الوقت'],
        is_required: true,
        metadata: { score_values: [0, 1, 2, 3, 4, 5] }
      },
      {
        question_text: 'Over the last 2 weeks: I woke up feeling fresh and rested',
        question_text_ar: 'خلال الأسبوعين الماضيين: استيقظت وأنا أشعر بالانتعاش والراحة',
        question_type: 'likert_scale',
        options: ['At no time', 'Some of the time', 'Less than half the time', 'More than half the time', 'Most of the time', 'All of the time'],
        options_ar: ['لم أشعر أبداً', 'بعض الوقت', 'أقل من نصف الوقت', 'أكثر من نصف الوقت', 'معظم الوقت', 'طوال الوقت'],
        is_required: true,
        metadata: { score_values: [0, 1, 2, 3, 4, 5] }
      },
      {
        question_text: 'Over the last 2 weeks: My daily life has been filled with things that interest me',
        question_text_ar: 'خلال الأسبوعين الماضيين: كانت حياتي اليومية مليئة بالأشياء التي تهمني',
        question_type: 'likert_scale',
        options: ['At no time', 'Some of the time', 'Less than half the time', 'More than half the time', 'Most of the time', 'All of the time'],
        options_ar: ['لم أشعر أبداً', 'بعض الوقت', 'أقل من نصف الوقت', 'أكثر من نصف الوقت', 'معظم الوقت', 'طوال الوقت'],
        is_required: true,
        metadata: { score_values: [0, 1, 2, 3, 4, 5] }
      }
    ]
  },
  {
    id: 'phq9-depression',
    name: 'PHQ-9 Depression Screening',
    name_ar: 'استبيان الصحة النفسية PHQ-9 لفحص الاكتئاب',
    description: 'A multipurpose instrument for screening, diagnosing, monitoring and measuring the severity of depression.',
    description_ar: 'أداة متعددة الأغراض لفحص وتشخيص ومراقبة وقياس شدة الاكتئاب.',
    category: 'health',
    tags: ['mental health', 'depression', 'screening', 'clinical', 'validated'],
    source: 'Pfizer Inc.',
    estimated_time: 5,
    icon: '💭',
    questions: [
      {
        question_text: 'Over the last 2 weeks, how often have you been bothered by: Little interest or pleasure in doing things',
        question_text_ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من: قلة الاهتمام أو المتعة في القيام بالأشياء',
        question_type: 'multiple_choice',
        options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'],
        options_ar: ['إطلاقاً', 'عدة أيام', 'أكثر من نصف الأيام', 'تقريباً كل يوم'],
        is_required: true,
        metadata: { score_values: [0, 1, 2, 3] }
      },
      {
        question_text: 'Over the last 2 weeks, how often have you been bothered by: Feeling down, depressed, or hopeless',
        question_text_ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من: الشعور بالحزن أو الاكتئاب أو اليأس',
        question_type: 'multiple_choice',
        options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'],
        options_ar: ['إطلاقاً', 'عدة أيام', 'أكثر من نصف الأيام', 'تقريباً كل يوم'],
        is_required: true,
        metadata: { score_values: [0, 1, 2, 3] }
      },
      {
        question_text: 'Over the last 2 weeks, how often have you been bothered by: Trouble falling or staying asleep, or sleeping too much',
        question_text_ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من: صعوبة النوم أو البقاء نائماً، أو النوم الزائد',
        question_type: 'multiple_choice',
        options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'],
        options_ar: ['إطلاقاً', 'عدة أيام', 'أكثر من نصف الأيام', 'تقريباً كل يوم'],
        is_required: true,
        metadata: { score_values: [0, 1, 2, 3] }
      }
    ]
  },
  {
    id: 'gad7-anxiety',
    name: 'GAD-7 Anxiety Screening',
    name_ar: 'استبيان GAD-7 لفحص القلق',
    description: 'A brief measure for assessing generalized anxiety disorder.',
    description_ar: 'مقياس موجز لتقييم اضطراب القلق العام.',
    category: 'health',
    tags: ['mental health', 'anxiety', 'screening', 'clinical', 'validated'],
    source: 'Spitzer, Kroenke, Williams',
    estimated_time: 5,
    icon: '😰',
    questions: [
      {
        question_text: 'Over the last 2 weeks, how often have you been bothered by: Feeling nervous, anxious, or on edge',
        question_text_ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من: الشعور بالتوتر أو القلق أو التوتر',
        question_type: 'multiple_choice',
        options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'],
        options_ar: ['إطلاقاً', 'عدة أيام', 'أكثر من نصف الأيام', 'تقريباً كل يوم'],
        is_required: true,
        metadata: { score_values: [0, 1, 2, 3] }
      },
      {
        question_text: 'Over the last 2 weeks, how often have you been bothered by: Not being able to stop or control worrying',
        question_text_ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من: عدم القدرة على التوقف أو السيطرة على القلق',
        question_type: 'multiple_choice',
        options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'],
        options_ar: ['إطلاقاً', 'عدة أيام', 'أكثر من نصف الأيام', 'تقريباً كل يوم'],
        is_required: true,
        metadata: { score_values: [0, 1, 2, 3] }
      },
      {
        question_text: 'Over the last 2 weeks, how often have you been bothered by: Worrying too much about different things',
        question_text_ar: 'خلال الأسبوعين الماضيين، كم مرة انزعجت من: القلق الزائد بشأن أشياء مختلفة',
        question_type: 'multiple_choice',
        options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'],
        options_ar: ['إطلاقاً', 'عدة أيام', 'أكثر من نصف الأيام', 'تقريباً كل يوم'],
        is_required: true,
        metadata: { score_values: [0, 1, 2, 3] }
      }
    ]
  },
  {
    id: 'basic-demographics',
    name: 'Basic Demographics Survey',
    name_ar: 'استبيان التركيبة السكانية الأساسية',
    description: 'Collect essential demographic information including age, gender, education, employment, and household data.',
    description_ar: 'جمع المعلومات الديموغرافية الأساسية بما في ذلك العمر والجنس والتعليم والعمل وبيانات الأسرة.',
    category: 'demographics',
    tags: ['demographics', 'baseline', 'standard', 'essential'],
    source: 'Standard Demographics',
    estimated_time: 7,
    icon: '👥',
    questions: [
      {
        question_text: 'What is your age?',
        question_text_ar: 'كم عمرك؟',
        question_type: 'numeric',
        is_required: true,
        validation_rules: { min: 0, max: 120 }
      },
      {
        question_text: 'What is your gender?',
        question_text_ar: 'ما هو جنسك؟',
        question_type: 'multiple_choice',
        options: ['Male', 'Female', 'Prefer not to say'],
        options_ar: ['ذكر', 'أنثى', 'أفضل عدم الإفصاح'],
        is_required: true
      },
      {
        question_text: 'What is your highest level of education?',
        question_text_ar: 'ما هو أعلى مستوى تعليمي حصلت عليه؟',
        question_type: 'multiple_choice',
        options: ['No formal education', 'Primary education', 'Secondary education', 'Vocational training', 'University degree', 'Postgraduate degree'],
        options_ar: ['لا يوجد تعليم رسمي', 'تعليم ابتدائي', 'تعليم ثانوي', 'تدريب مهني', 'شهادة جامعية', 'شهادة دراسات عليا'],
        is_required: true
      },
      {
        question_text: 'What is your current employment status?',
        question_text_ar: 'ما هي حالتك الوظيفية الحالية؟',
        question_type: 'multiple_choice',
        options: ['Employed full-time', 'Employed part-time', 'Self-employed', 'Unemployed', 'Student', 'Retired', 'Unable to work'],
        options_ar: ['موظف بدوام كامل', 'موظف بدوام جزئي', 'عمل حر', 'عاطل عن العمل', 'طالب', 'متقاعد', 'غير قادر على العمل'],
        is_required: true
      },
      {
        question_text: 'What is your marital status?',
        question_text_ar: 'ما هي حالتك الاجتماعية؟',
        question_type: 'multiple_choice',
        options: ['Single', 'Married', 'Divorced', 'Widowed'],
        options_ar: ['أعزب', 'متزوج', 'مطلق', 'أرمل'],
        is_required: true
      },
      {
        question_text: 'How many people live in your household (including yourself)?',
        question_text_ar: 'كم عدد الأشخاص الذين يعيشون في منزلك (بما في ذلك نفسك)؟',
        question_type: 'numeric',
        is_required: true,
        validation_rules: { min: 1, max: 50 }
      }
    ]
  },
  {
    id: 'program-satisfaction',
    name: 'Program Satisfaction Survey',
    name_ar: 'استبيان الرضا عن البرنامج',
    description: 'Measure beneficiary satisfaction with program services, staff, facilities, and overall experience.',
    description_ar: 'قياس رضا المستفيدين عن خدمات البرنامج والموظفين والمرافق والتجربة العامة.',
    category: 'satisfaction',
    tags: ['satisfaction', 'feedback', 'quality', 'NPS'],
    source: 'Program Evaluation Standard',
    estimated_time: 8,
    icon: '⭐',
    questions: [
      {
        question_text: 'Overall, how satisfied are you with the program?',
        question_text_ar: 'بشكل عام، ما مدى رضاك عن البرنامج؟',
        question_type: 'rating',
        is_required: true,
        metadata: { scale: 5, labels: ['Very Dissatisfied', 'Dissatisfied', 'Neutral', 'Satisfied', 'Very Satisfied'] }
      },
      {
        question_text: 'How satisfied are you with the program staff?',
        question_text_ar: 'ما مدى رضاك عن موظفي البرنامج؟',
        question_type: 'rating',
        is_required: true,
        metadata: { scale: 5 }
      },
      {
        question_text: 'How satisfied are you with the quality of services provided?',
        question_text_ar: 'ما مدى رضاك عن جودة الخدمات المقدمة؟',
        question_type: 'rating',
        is_required: true,
        metadata: { scale: 5 }
      },
      {
        question_text: 'How satisfied are you with the program facilities?',
        question_text_ar: 'ما مدى رضاك عن مرافق البرنامج؟',
        question_type: 'rating',
        is_required: true,
        metadata: { scale: 5 }
      },
      {
        question_text: 'How satisfied are you with the timeliness of services?',
        question_text_ar: 'ما مدى رضاك عن توقيت الخدمات؟',
        question_type: 'rating',
        is_required: true,
        metadata: { scale: 5 }
      },
      {
        question_text: 'How likely are you to recommend this program to a friend or family member? (0 = Not at all likely, 10 = Extremely likely)',
        question_text_ar: 'ما مدى احتمالية توصيتك بهذا البرنامج لصديق أو أحد أفراد الأسرة؟ (0 = غير محتمل على الإطلاق، 10 = محتمل للغاية)',
        question_type: 'numeric',
        is_required: true,
        validation_rules: { min: 0, max: 10 },
        hint: 'Net Promoter Score (NPS)',
        hint_ar: 'درجة المروج الصافي (NPS)'
      },
      {
        question_text: 'What did you like most about the program?',
        question_text_ar: 'ما الذي أعجبك أكثر في البرنامج؟',
        question_type: 'text',
        is_required: false,
        validation_rules: { minLength: 10, maxLength: 500 }
      },
      {
        question_text: 'What could be improved in the program?',
        question_text_ar: 'ما الذي يمكن تحسينه في البرنامج؟',
        question_type: 'text',
        is_required: false,
        validation_rules: { minLength: 10, maxLength: 500 }
      }
    ]
  },
  {
    id: 'livelihood-impact',
    name: 'Livelihood Impact Survey',
    name_ar: 'استبيان تأثير سبل العيش',
    description: 'Assess changes in income, employment, skills, and assets as a result of program participation.',
    description_ar: 'تقييم التغييرات في الدخل والعمل والمهارات والأصول نتيجة المشاركة في البرنامج.',
    category: 'impact',
    tags: ['livelihood', 'income', 'employment', 'skills', 'impact assessment'],
    source: 'Impact Evaluation Standard',
    estimated_time: 10,
    icon: '💼',
    questions: [
      {
        question_text: 'Has your income changed since participating in the program?',
        question_text_ar: 'هل تغير دخلك منذ المشاركة في البرنامج؟',
        question_type: 'multiple_choice',
        options: ['Significantly increased', 'Slightly increased', 'Stayed the same', 'Slightly decreased', 'Significantly decreased'],
        options_ar: ['زاد بشكل كبير', 'زاد قليلاً', 'بقي كما هو', 'انخفض قليلاً', 'انخفض بشكل كبير'],
        is_required: true
      },
      {
        question_text: 'What is your current monthly income (in local currency)?',
        question_text_ar: 'ما هو دخلك الشهري الحالي (بالعملة المحلية)؟',
        question_type: 'numeric',
        is_required: false,
        validation_rules: { min: 0 }
      },
      {
        question_text: 'Has your employment status changed since participating in the program?',
        question_text_ar: 'هل تغيرت حالتك الوظيفية منذ المشاركة في البرنامج؟',
        question_type: 'multiple_choice',
        options: ['Yes, found employment', 'Yes, changed to better job', 'Yes, became self-employed', 'No change', 'Yes, lost employment'],
        options_ar: ['نعم، وجدت عمل', 'نعم، انتقلت لوظيفة أفضل', 'نعم، أصبحت صاحب عمل حر', 'لا يوجد تغيير', 'نعم، فقدت عملي'],
        is_required: true
      },
      {
        question_text: 'Have you gained new skills through the program?',
        question_text_ar: 'هل اكتسبت مهارات جديدة من خلال البرنامج؟',
        question_type: 'yes_no',
        is_required: true
      },
      {
        question_text: 'If yes, what new skills did you gain?',
        question_text_ar: 'إذا كانت الإجابة بنعم، ما هي المهارات الجديدة التي اكتسبتها؟',
        question_type: 'text',
        is_required: false,
        validation_rules: { minLength: 5, maxLength: 300 }
      },
      {
        question_text: 'Have you acquired any new assets (equipment, livestock, land, etc.) since participating in the program?',
        question_text_ar: 'هل اكتسبت أي أصول جديدة (معدات، ماشية، أرض، إلخ) منذ المشاركة في البرنامج؟',
        question_type: 'yes_no',
        is_required: true
      },
      {
        question_text: 'Overall, how would you rate the impact of the program on your livelihood?',
        question_text_ar: 'بشكل عام، كيف تقيم تأثير البرنامج على معيشتك؟',
        question_type: 'rating',
        is_required: true,
        metadata: { scale: 5, labels: ['No positive impact', 'Minor positive impact', 'Moderate positive impact', 'Significant positive impact', 'Major positive impact'] }
      }
    ]
  },
  {
    id: 'beneficiary-registration',
    name: 'Beneficiary Registration Form',
    name_ar: 'نموذج تسجيل المستفيدين',
    description: 'Comprehensive registration form for new program beneficiaries including contact information and eligibility criteria.',
    description_ar: 'نموذج تسجيل شامل للمستفيدين الجدد من البرنامج بما في ذلك معلومات الاتصال ومعايير الأهلية.',
    category: 'registration',
    tags: ['registration', 'enrollment', 'intake', 'beneficiary'],
    source: 'Program Management Standard',
    estimated_time: 12,
    icon: '📋',
    questions: [
      {
        question_text: 'Full Name',
        question_text_ar: 'الاسم الكامل',
        question_type: 'text',
        is_required: true,
        validation_rules: { minLength: 2, maxLength: 100 }
      },
      {
        question_text: 'Date of Birth',
        question_text_ar: 'تاريخ الميلاد',
        question_type: 'date',
        is_required: true
      },
      {
        question_text: 'National ID Number',
        question_text_ar: 'رقم الهوية الوطنية',
        question_type: 'text',
        is_required: true,
        validation_rules: { minLength: 5, maxLength: 20 }
      },
      {
        question_text: 'Phone Number',
        question_text_ar: 'رقم الهاتف',
        question_type: 'text',
        is_required: true,
        hint: 'Include country code',
        hint_ar: 'يشمل رمز البلد',
        validation_rules: { pattern: '^[+]?[0-9]{10,15}$' }
      },
      {
        question_text: 'Email Address (optional)',
        question_text_ar: 'عنوان البريد الإلكتروني (اختياري)',
        question_type: 'text',
        is_required: false,
        validation_rules: { pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$' }
      },
      {
        question_text: 'Governorate',
        question_text_ar: 'المحافظة',
        question_type: 'text',
        is_required: true
      },
      {
        question_text: 'City/District',
        question_text_ar: 'المدينة/المنطقة',
        question_type: 'text',
        is_required: true
      },
      {
        question_text: 'Full Address',
        question_text_ar: 'العنوان الكامل',
        question_type: 'text',
        is_required: true,
        validation_rules: { minLength: 10, maxLength: 200 }
      },
      {
        question_text: 'Do you meet the eligibility criteria for this program?',
        question_text_ar: 'هل تستوفي معايير الأهلية لهذا البرنامج؟',
        question_type: 'yes_no',
        is_required: true,
        hint: 'Staff will verify eligibility',
        hint_ar: 'سيتحقق الموظفون من الأهلية'
      },
      {
        question_text: 'How did you hear about this program?',
        question_text_ar: 'كيف سمعت عن هذا البرنامج؟',
        question_type: 'multiple_choice',
        options: ['Community meeting', 'Friend/Family', 'Social media', 'Local organization', 'Government office', 'Other'],
        options_ar: ['اجتماع مجتمعي', 'صديق/عائلة', 'وسائل التواصل الاجتماعي', 'منظمة محلية', 'مكتب حكومي', 'أخرى'],
        is_required: false
      }
    ]
  }
];

export function getSurveyTemplateById(id: string): SurveyTemplate | undefined {
  return surveyTemplates.find(template => template.id === id);
}

export function getSurveyTemplatesByCategory(category: string): SurveyTemplate[] {
  if (category === 'all') return surveyTemplates;
  return surveyTemplates.filter(template => template.category === category);
}

export function searchSurveyTemplates(query: string): SurveyTemplate[] {
  const lowerQuery = query.toLowerCase();
  return surveyTemplates.filter(template => 
    template.name.toLowerCase().includes(lowerQuery) ||
    template.name_ar.includes(query) ||
    template.description.toLowerCase().includes(lowerQuery) ||
    template.description_ar.includes(query) ||
    template.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
}
