import type { Localized } from '../types/common';

/**
 * Answer options for the intake questionnaires. Keys are stored in the database;
 * labels are translated at display time, so changing a label never breaks data.
 */
export const PAIN_SINCE = ['today', 'days2to3', 'week', 'overWeek'] as const;
export const PAIN_TRIGGERS = ['cold', 'hot', 'sweet', 'biting', 'night', 'none'] as const;
export const WEIGHT_GOALS = ['lose', 'maintain', 'muscle', 'healthy'] as const;
export const CONDITIONS = ['diabetes', 'bloodPressure', 'thyroid', 'cholesterol'] as const;
export const BODY_AREAS = [
  'abdomen',
  'flanks',
  'glutes',
  'thighs',
  'arms',
  'back',
  'doubleChin',
] as const;
export const FACE_AREAS = [
  'forehead',
  'frownLines',
  'aroundEyes',
  'underEyes',
  'lips',
  'cheeks',
  'jawline',
  'chin',
  'neck',
] as const;
export const YES_NO = ['yes', 'no'] as const;

export type PainSince = (typeof PAIN_SINCE)[number];
export type PainTrigger = (typeof PAIN_TRIGGERS)[number];
export type WeightGoal = (typeof WEIGHT_GOALS)[number];
export type Condition = (typeof CONDITIONS)[number];
export type BodyArea = (typeof BODY_AREAS)[number];
export type FaceArea = (typeof FACE_AREAS)[number];
export type YesNo = (typeof YES_NO)[number];

export const OPTION_LABELS = {
  painSince: {
    today: { ar: 'اليوم', he: 'היום', en: 'Today' },
    days2to3: { ar: '2-3 أيام', he: '2–3 ימים', en: '2–3 days' },
    week: { ar: 'أسبوع', he: 'שבוע', en: 'A week' },
    overWeek: { ar: 'أكثر من أسبوع', he: 'יותר משבוע', en: 'Over a week' },
  },
  painTriggers: {
    cold: { ar: 'البارد', he: 'קר', en: 'Cold' },
    hot: { ar: 'السخن', he: 'חם', en: 'Hot' },
    sweet: { ar: 'الحلو', he: 'מתוק', en: 'Sweet' },
    biting: { ar: 'العض والمضغ', he: 'נשיכה ולעיסה', en: 'Biting/chewing' },
    night: { ar: 'بالليل', he: 'בלילה', en: 'At night' },
    none: { ar: 'بدون سبب', he: 'ללא סיבה', en: 'No trigger' },
  },
  weightGoals: {
    lose: { ar: 'تنزيل وزن', he: 'ירידה במשקל', en: 'Lose weight' },
    maintain: { ar: 'تثبيت وزن', he: 'שמירה על משקל', en: 'Maintain' },
    muscle: { ar: 'بناء عضل', he: 'בניית שריר', en: 'Build muscle' },
    healthy: { ar: 'تغذية صحية', he: 'תזונה בריאה', en: 'Eat healthier' },
  },
  conditions: {
    diabetes: { ar: 'سكري', he: 'סוכרת', en: 'Diabetes' },
    bloodPressure: { ar: 'ضغط', he: 'לחץ דם', en: 'Blood pressure' },
    thyroid: { ar: 'غدة درقية', he: 'בלוטת התריס', en: 'Thyroid' },
    cholesterol: { ar: 'كولسترول', he: 'כולסטרול', en: 'Cholesterol' },
  },
  bodyAreas: {
    abdomen: { ar: 'البطن', he: 'בטן', en: 'Abdomen' },
    flanks: { ar: 'الخواصر', he: 'מותניים', en: 'Flanks' },
    glutes: { ar: 'الأرداف', he: 'ישבן', en: 'Glutes' },
    thighs: { ar: 'الفخذين', he: 'ירכיים', en: 'Thighs' },
    arms: { ar: 'الذراعين', he: 'זרועות', en: 'Arms' },
    back: { ar: 'الظهر', he: 'גב', en: 'Back' },
    doubleChin: { ar: 'الذقن المزدوج', he: 'סנטר כפול', en: 'Double chin' },
  },
  faceAreas: {
    forehead: { ar: 'الجبين', he: 'מצח', en: 'Forehead' },
    frownLines: { ar: 'بين الحاجبين', he: 'בין הגבות', en: 'Frown lines' },
    aroundEyes: { ar: 'حول العيون', he: 'סביב העיניים', en: 'Around the eyes' },
    underEyes: { ar: 'تحت العين', he: 'מתחת לעיניים', en: 'Under the eyes' },
    lips: { ar: 'الشفايف', he: 'שפתיים', en: 'Lips' },
    cheeks: { ar: 'الخدود', he: 'לחיים', en: 'Cheeks' },
    jawline: { ar: 'خط الفك', he: 'קו הלסת', en: 'Jawline' },
    chin: { ar: 'الذقن', he: 'סנטר', en: 'Chin' },
    neck: { ar: 'الرقبة', he: 'צוואר', en: 'Neck' },
  },
} as const satisfies Record<string, Record<string, Localized>>;

export type OptionGroup = keyof typeof OPTION_LABELS;
