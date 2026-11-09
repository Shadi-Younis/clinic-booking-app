import type { Catalog } from '../types/catalog';

/**
 * The clinic's modules. Each clinic is self-contained (doctors + services +
 * the intake form each service uses). To add a clinic or a service, add an
 * entry here — every app picks it up automatically.
 *
 * Names, doctors and prices below are demo placeholders.
 */
export const DEFAULT_CATALOG: Catalog = {
  brand: {
    name: { ar: 'ميرا كلينك', he: 'מירה קליניק', en: 'Mira Clinic' },
    tagline: {
      ar: 'أسنان · تنحيف · تجميل',
      he: 'שיניים · הרזיה · אסתטיקה',
      en: 'Dental · Weight · Aesthetics',
    },
    phone: '04-600-2020',
    address: {
      ar: 'شارع الجامعة 12، الطابق الثاني',
      he: 'רחוב האוניברסיטה 12, קומה 2',
      en: '12 University St., 2nd floor',
    },
  },
  clinics: [
    {
      id: 'dental',
      icon: 'tooth',
      accent: 'dental',
      name: { ar: 'عيادة الأسنان', he: 'מרפאת שיניים', en: 'Dental Clinic' },
      shortName: { ar: 'أسنان', he: 'שיניים', en: 'Dental' },
      description: {
        ar: 'فحص، علاج وجع، تجميل وزراعة',
        he: 'בדיקות, טיפול בכאב, אסתטיקה והשתלות',
        en: 'Check-ups, pain relief, cosmetics & implants',
      },
      doctors: [
        {
          id: 'd1',
          name: { ar: 'د. سامر خطيب', he: 'ד״ר סאמר ח׳טיב', en: 'Dr. Samer Khatib' },
          role: { ar: 'جراحة وزراعة', he: 'כירורגיה והשתלות', en: 'Surgery & implants' },
        },
        {
          id: 'd2',
          name: { ar: 'د. رنا حداد', he: 'ד״ר ראנה חדאד', en: 'Dr. Rana Haddad' },
          role: { ar: 'تقويم وتجميل', he: 'יישור ואסתטיקה', en: 'Orthodontics & cosmetic' },
        },
      ],
      services: [
        {
          id: 'pain',
          intake: 'pain',
          durationMin: 30,
          priority: true,
          name: { ar: 'وجع أو ألم بالسن', he: 'כאב שיניים', en: 'Toothache' },
          description: {
            ar: 'تشخيص سبب الوجع وتخفيفه بنفس الزيارة',
            he: 'אבחון הכאב והקלה כבר באותו ביקור',
            en: 'Find the cause and relieve it in the same visit',
          },
          price: { ar: '₪150', he: '₪150', en: '₪150' },
        },
        {
          id: 'checkup',
          intake: 'none',
          durationMin: 45,
          name: {
            ar: 'فحص دوري وتنظيف جير',
            he: 'בדיקה תקופתית וניקוי אבנית',
            en: 'Check-up & scaling',
          },
          description: {
            ar: 'فحص شامل، تنظيف وتلميع',
            he: 'בדיקה מקיפה, ניקוי והברקה',
            en: 'Full exam, cleaning & polish',
          },
          price: { ar: '₪250', he: '₪250', en: '₪250' },
        },
        {
          id: 'filling',
          intake: 'teeth',
          durationMin: 45,
          name: { ar: 'حشوة تجميلية', he: 'סתימה לבנה', en: 'Tooth-coloured filling' },
          description: {
            ar: 'حشوة بلون السن',
            he: 'סתימה בצבע השן',
            en: 'Matches your natural tooth',
          },
          price: { ar: '₪300', he: '₪300', en: '₪300' },
        },
        {
          id: 'root-canal',
          intake: 'teeth',
          durationMin: 60,
          name: { ar: 'علاج عصب', he: 'טיפול שורש', en: 'Root canal' },
          description: {
            ar: 'جلسة علاج قناة الجذر',
            he: 'טיפול בתעלת השורש',
            en: 'Root canal session',
          },
          price: { ar: '₪900', he: '₪900', en: '₪900' },
        },
        {
          id: 'extraction',
          intake: 'teeth',
          durationMin: 30,
          name: { ar: 'خلع سن', he: 'עקירת שן', en: 'Extraction' },
          description: {
            ar: 'خلع عادي أو جراحي',
            he: 'עקירה רגילה או כירורגית',
            en: 'Simple or surgical',
          },
          price: { ar: '₪250', he: '₪250', en: '₪250' },
        },
        {
          id: 'implant-consult',
          intake: 'teeth',
          durationMin: 30,
          name: { ar: 'استشارة زراعة', he: 'ייעוץ השתלות', en: 'Implant consultation' },
          description: {
            ar: 'فحص وصورة وخطة علاج',
            he: 'בדיקה, צילום ותוכנית טיפול',
            en: 'Exam, X-ray & treatment plan',
          },
          price: { ar: '₪100', he: '₪100', en: '₪100' },
        },
        {
          id: 'ortho-consult',
          intake: 'none',
          durationMin: 30,
          name: { ar: 'استشارة تقويم', he: 'ייעוץ יישור שיניים', en: 'Orthodontic consultation' },
          description: {
            ar: 'تقويم شفاف أو تقليدي',
            he: 'קשתיות שקופות או גשר קבוע',
            en: 'Clear aligners or braces',
          },
          price: { ar: '₪100', he: '₪100', en: '₪100' },
        },
        {
          id: 'whitening',
          intake: 'none',
          durationMin: 60,
          name: { ar: 'تبييض أسنان', he: 'הלבנת שיניים', en: 'Teeth whitening' },
          description: {
            ar: 'تبييض بالعيادة بجلسة وحدة',
            he: 'הלבנה במרפאה בפגישה אחת',
            en: 'In-clinic, single session',
          },
          price: { ar: '₪1,200', he: '₪1,200', en: '₪1,200' },
        },
      ],
    },
    {
      id: 'slim',
      icon: 'scale',
      accent: 'slim',
      name: {
        ar: 'عيادة التنحيف والتغذية',
        he: 'מרפאת הרזיה ותזונה',
        en: 'Weight & Nutrition Clinic',
      },
      shortName: { ar: 'تنحيف', he: 'הרזיה', en: 'Weight' },
      description: {
        ar: 'برامج تنزيل وزن ومتابعة تغذية',
        he: 'תוכניות ירידה במשקל וליווי תזונתי',
        en: 'Weight-loss programmes & nutrition follow-up',
      },
      doctors: [
        {
          id: 's1',
          name: { ar: 'د. كريم ناصر', he: 'ד״ר כרים נאסר', en: 'Dr. Karim Nasser' },
          role: { ar: 'طب السمنة', he: 'רפואת השמנה', en: 'Obesity medicine' },
        },
        {
          id: 's2',
          name: { ar: 'ليان منصور', he: 'ליאן מנסור', en: 'Layan Mansour' },
          role: { ar: 'أخصائية تغذية علاجية', he: 'דיאטנית קלינית', en: 'Clinical dietitian' },
        },
      ],
      services: [
        {
          id: 'first-visit',
          intake: 'weight',
          durationMin: 45,
          name: {
            ar: 'استشارة أولى + فحص InBody',
            he: 'ייעוץ ראשון + בדיקת InBody',
            en: 'First visit + InBody scan',
          },
          description: {
            ar: 'تحليل تركيب الجسم وبناء خطة',
            he: 'ניתוח הרכב גוף ובניית תוכנית',
            en: 'Body composition analysis & a plan',
          },
          price: { ar: '₪200', he: '₪200', en: '₪200' },
        },
        {
          id: 'follow-up',
          intake: 'weight',
          durationMin: 20,
          name: { ar: 'متابعة دورية', he: 'מעקב תקופתי', en: 'Follow-up' },
          description: {
            ar: 'وزن، قياسات وتعديل البرنامج',
            he: 'שקילה, היקפים ועדכון התוכנית',
            en: 'Weigh-in, measurements, plan tweaks',
          },
          price: { ar: '₪120', he: '₪120', en: '₪120' },
        },
        {
          id: 'meal-plan',
          intake: 'weight',
          durationMin: 40,
          name: { ar: 'برنامج غذائي شخصي', he: 'תפריט אישי', en: 'Personal meal plan' },
          description: {
            ar: 'قائمة أسبوعية حسب نمط حياتك',
            he: 'תפריט שבועי לפי אורח החיים שלך',
            en: 'A weekly menu that fits your life',
          },
          price: { ar: '₪350', he: '₪350', en: '₪350' },
        },
        {
          id: 'body-contouring',
          intake: 'body',
          durationMin: 45,
          name: {
            ar: 'جلسة نحت وتنحيف موضعي',
            he: 'טיפול חיטוב ממוקד',
            en: 'Body contouring session',
          },
          description: {
            ar: 'أجهزة نحت للمناطق العنيدة',
            he: 'מכשור לאזורים עקשניים',
            en: 'Devices for stubborn areas',
          },
          price: { ar: '₪400', he: '₪400', en: '₪400' },
        },
      ],
    },
    {
      id: 'aesthetics',
      icon: 'sparkle',
      accent: 'aesthetics',
      name: { ar: 'عيادة التجميل', he: 'מרפאה אסתטית', en: 'Aesthetics Clinic' },
      shortName: { ar: 'تجميل', he: 'אסתטיקה', en: 'Aesthetics' },
      description: {
        ar: 'بوتوكس، فيلر ونضارة البشرة',
        he: 'בוטוקס, חומרי מילוי ורעננות העור',
        en: 'Botox, fillers & skin glow',
      },
      doctors: [
        {
          id: 'a1',
          name: { ar: 'د. نور عبد الله', he: 'ד״ר נור עבדאללה', en: 'Dr. Nour Abdallah' },
          role: { ar: 'طب تجميلي', he: 'רפואה אסתטית', en: 'Aesthetic medicine' },
        },
      ],
      services: [
        {
          id: 'botox',
          intake: 'face',
          durationMin: 30,
          name: { ar: 'بوتوكس', he: 'בוטוקס', en: 'Botox' },
          description: {
            ar: 'تجاعيد الجبين وحول العيون',
            he: 'קמטי מצח וסביב העיניים',
            en: 'Forehead & eye lines',
          },
          price: { ar: '₪900', he: '₪900', en: '₪900' },
        },
        {
          id: 'filler',
          intake: 'face',
          durationMin: 45,
          name: { ar: 'فيلر', he: 'חומרי מילוי', en: 'Fillers' },
          description: {
            ar: 'شفايف، خدود، فك وذقن',
            he: 'שפתיים, לחיים, לסת וסנטר',
            en: 'Lips, cheeks, jaw & chin',
          },
          price: { ar: '₪1,400', he: '₪1,400', en: '₪1,400' },
        },
        {
          id: 'under-eye',
          intake: 'face',
          durationMin: 30,
          name: { ar: 'علاج الهالات', he: 'טיפול בהילות', en: 'Under-eye treatment' },
          description: {
            ar: 'فيلر تحت العين أو ميزو',
            he: 'מילוי מתחת לעין או מזותרפיה',
            en: 'Tear-trough filler or meso',
          },
          price: { ar: '₪800', he: '₪800', en: '₪800' },
        },
        {
          id: 'mesotherapy',
          intake: 'face',
          durationMin: 40,
          name: { ar: 'نضارة وميزوثيرابي', he: 'מזותרפיה ורעננות', en: 'Skin glow & mesotherapy' },
          description: {
            ar: 'فيتامينات وهيالورونيك للبشرة',
            he: 'ויטמינים וחומצה היאלורונית לעור',
            en: 'Vitamins & hyaluronic acid',
          },
          price: { ar: '₪600', he: '₪600', en: '₪600' },
        },
        {
          id: 'aesthetic-consult',
          intake: 'none',
          durationMin: 20,
          name: { ar: 'استشارة تجميل', he: 'ייעוץ אסתטי', en: 'Aesthetic consultation' },
          description: {
            ar: 'تقييم وخطة بدون التزام',
            he: 'הערכה ותוכנית ללא התחייבות',
            en: 'Assessment & plan, no commitment',
          },
          price: { ar: 'مجانًا', he: 'חינם', en: 'Free' },
        },
      ],
    },
  ],
};
