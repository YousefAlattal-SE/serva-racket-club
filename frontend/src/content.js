import servaCourtsPanorama from './assets/serva-courts-panorama.webp'
import servaCourtLines from './assets/serva-court-lines.webp'
import servaLogoSign from './assets/serva-logo-sign.webp'
import servaPickleballGear from './assets/serva-pickleball-gear.webp'
import servaTableTennis from './assets/serva-table-tennis.webp'
import servaPadelCourts from './assets/serva-padel-courts.webp'
import servaReception from './assets/serva-reception.webp'
import servaLounge from './assets/serva-lounge.webp'

export const SERVA_CONTENT = {
  brand: {
    name: 'SERVA',
    tagline: 'RACKET CLUB',
  },
  contact: {
    address: 'Othman Naseef Street, Dahyet Al-Nakheel, Amman, Jordan',
    phone: '07 9908 6077',
    website: 'servaclub.com',
    hours: 'Every day, 8:00 AM to 2:00 AM',
    whatsapp: '0799086077',
  },
  hours: { openHour: 8, closeHour: 2 },
  nav: [
    { id: 'courts', en: 'Courts', ar: 'الملاعب' },
    { id: 'pricing', en: 'Pricing', ar: 'الأسعار' },
    { id: 'matchmaking', en: 'Matchmaking', ar: 'المباريات' },
    { id: 'membership', en: 'Membership', ar: 'العضوية' },
    { id: 'gallery', en: 'Gallery', ar: 'المعرض' },
    { id: 'contact', en: 'Contact', ar: 'تواصل معنا' },
  ],
  hero: {
    eyebrow: { en: 'Amman · Dahyet Al-Nakheel', ar: 'عمّان · ضاحية النخيل' },
    title: { en: 'Your Game.\nYour Court.\nTill 2 AM.', ar: 'لعبتك.\nملعبك.\nحتى 2 صباحًا.' },
    body: {
      en: "Amman's premium racket club. 4 padel courts, 2 tennis courts, 1 pickleball court — floodlit, online-bookable, and open 18 hours a day.",
      ar: 'نادي سيرفا للرياضات بالراكت في عمّان. 4 ملاعب بادل، ملعبان للتنس، وملعب بيكلبول واحد — مضاءة، قابلة للحجز أونلاين، ومفتوحة 18 ساعة يوميًا.',
    },
    primary: { en: 'Book a Court', ar: 'احجز ملعبًا' },
    secondary: { en: 'Explore Courts', ar: 'استكشف الملاعب' },
  },
  stats: [
    { value: 7, suffix: '', en: 'Courts', ar: 'ملاعب' },
    { value: 3, suffix: '', en: 'Sports', ar: 'رياضات' },
    { value: 18, suffix: '', en: 'Hours Open Daily', ar: 'ساعة يوميًا' },
    { value: 7, suffix: '', en: 'Days a Week', ar: 'أيام أسبوعيًا' },
  ],
  courts: [
    {
      key: 'padel',
      count: 4,
      label: { en: 'PADEL', ar: 'بـادل' },
      title: { en: 'Fast rallies.\nBetter nights.', ar: 'تبادلات أسرع.\nليالٍ أفضل.' },
      description: { en: 'Four premium panoramic courts for competitive games, social sessions, and everything in between.', ar: 'أربعة ملاعب بانورامية فاخرة للمنافسات والجلسات الاجتماعية وكل ما بينهما.' },
      image: servaPadelCourts,
      features: { en: ['4 courts', 'Floodlit', 'Premium turf', 'Glass panoramic walls'], ar: ['4 ملاعب', 'إضاءة ليلية', 'عشب فاخر', 'واجهات زجاجية بانورامية'] },
    },
    {
      key: 'tennis',
      count: 2,
      label: { en: 'TENNIS', ar: 'تنس' },
      title: { en: 'Classic game.\nModern energy.', ar: 'لعبة كلاسيكية.\nبطاقة عصرية.' },
      description: { en: 'Two competition-ready courts tuned for serious practice and after-dark rallies.', ar: 'ملعبان جاهزان للمنافسة للتدريب الجاد والتبادلات الليلية.' },
      image: servaCourtsPanorama,
      features: { en: ['2 courts', 'Night lighting', 'Pro surface', 'Flexible sessions'], ar: ['ملعبان', 'إضاءة ليلية', 'سطح احترافي', 'جلسات مرنة'] },
    },
    {
      key: 'pickleball',
      count: 1,
      label: { en: 'PICKLEBALL', ar: 'بيكلبول' },
      title: { en: 'Small court.\nBig social energy.', ar: 'ملعب أصغر.\nطاقة اجتماعية أكبر.' },
      description: { en: 'One dedicated court for the sport everyone is talking about—easy to learn, hard to stop.', ar: 'ملعب مخصص للرياضة التي يتحدث عنها الجميع — سهلة التعلّم، صعبة التوقّف.' },
      image: servaPickleballGear,
      features: { en: ['1 court', 'Floodlit', 'Fast surface', 'Social-friendly'], ar: ['ملعب واحد', 'إضاءة ليلية', 'سطح سريع', 'مثالي للجلسات الاجتماعية'] },
    },
  ],
  bookingSteps: [
    { number: '01', enTitle: 'Choose your sport', arTitle: 'اختر رياضتك', en: 'Pick padel, tennis, or pickleball.', ar: 'اختر البادل أو التنس أو البيكلبول.' },
    { number: '02', enTitle: 'Pick a time', arTitle: 'اختر الموعد', en: 'Book up to 7 days ahead.', ar: 'احجز حتى 7 أيام مسبقًا.' },
    { number: '03', enTitle: 'Pay securely', arTitle: 'ادفع بأمان', en: 'Simple, secure checkout flow.', ar: 'عملية دفع بسيطة وآمنة.' },
    { number: '04', enTitle: 'Play', arTitle: 'العب', en: 'Show up, warm up, go.', ar: 'احضر، أحمِ نفسك، وابدأ.' },
  ],
  pricing: {
    hours: {
      offPeak: {
        en: ['8:00 AM — 5:00 PM', '12:00 AM — 2:00 AM'],
        ar: ['8:00 صباحًا — 5:00 مساءً', '12:00 منتصف الليل — 2:00 صباحًا'],
      },
      peak: {
        en: '5:00 PM — 12:00 AM',
        ar: '5:00 مساءً — 12:00 منتصف الليل',
      },
    },
    padel: { offPeak: 25, peak: 35 },
    tennis: { offPeak: 16, peak: 22 },
    pickleball: { offPeak: 16, peak: 20 },
  },
  membership: [
    {
      key: 'casual', price: 0, enTitle: 'Casual', arTitle: 'أساسي', enBody: 'For players who want the club without the commitment.', arBody: 'للاعبين الذين يريدون تجربة النادي بدون التزام طويل.',
      enBenefits: ['Book up to 7 days ahead', 'Standard hourly rates', 'Racket rental available', 'Access to café & lounge'], arBenefits: ['احجز حتى 7 أيام مسبقًا', 'الأسعار العادية بالساعة', 'استئجار المضارب متاح', 'الدخول إلى المقهى والصالة'],
    },
    {
      key: 'regular', price: 79, popular: true, enTitle: 'Regular', arTitle: 'منتظم', enBody: 'For weekly players who like a little more value.', arBody: 'للاعبين الأسبوعيين الذين يريدون قيمة أكبر.',
      enBenefits: ['6 hours of court time monthly', '20% off every extra hour', 'Weekly recurring slots reserved', 'Priority booking window', 'Free racket rental'], arBenefits: ['6 ساعات لعب شهريًا', 'خصم 20% على كل ساعة إضافية', 'مواعيد أسبوعية ثابتة محجوزة لك', 'أولوية في نافذة الحجز', 'استئجار مضرب مجاني'],
    },
    {
      key: 'vip', price: 189, enTitle: 'VIP', arTitle: 'VIP', enBody: 'For your most committed season on court.', arBody: 'لأكثر مواسمك التزامًا داخل الملعب.',
      enBenefits: ['Unlimited off-peak court time', '35% off all peak hours', 'Guaranteed weekend slots', '2 free guest passes monthly', 'Complimentary locker & towels', 'Free monthly coaching session'], arBenefits: ['ساعات لعب غير محدودة خارج الذروة', 'خصم 35% على كل ساعات الذروة', 'مواعيد مضمونة في عطلة نهاية الأسبوع', 'دعوتان مجانيتان للضيوف شهريًا', 'خزانة ومناشف مجانية', 'حصة تدريب مجانية شهريًا'],
    },
  ],
  why: [
    { size: 'large', icon: 'moon', enTitle: 'Play after dark', arTitle: 'العب بعد الغروب', en: 'Floodlit courts and late-night energy until 2 AM.', ar: 'ملاعب مضاءة وطاقة ليلية حتى الساعة 2 صباحًا.' },
    { size: 'tall', icon: 'clock', enTitle: '18 hours open', arTitle: '18 ساعة مفتوح', en: '8:00 AM to 2:00 AM, every day.', ar: 'من 8 صباحًا حتى 2 صباحًا يوميًا.' },
    { size: 'wide', icon: 'calendar', enTitle: 'Recurring slots', arTitle: 'حجوزات متكررة', en: 'Lock in your weekly game time without the back-and-forth.', ar: 'ثبّت موعد لعبك الأسبوعي بسهولة.' },
    { size: 'small', icon: 'spark', enTitle: 'Pro surfaces', arTitle: 'أسطح احترافية', en: 'Built for confident movement and consistent play.', ar: 'مصممة لحركة واثقة وأداء ثابت.' },
    { size: 'small', icon: 'car', enTitle: 'Easy parking', arTitle: 'مواقف سهلة', en: 'A smoother arrival from street to court.', ar: 'وصول أسهل من السيارة إلى الملعب.' },
    { size: 'medium', icon: 'cup', enTitle: 'Café & lounge', arTitle: 'كافيه وصالة', en: 'Stay after the match. Meet the community.', ar: 'ابقَ بعد المباراة والتقِ بالمجتمع.' },
  ],
  gallery: [
    { image: servaCourtsPanorama, alt: 'SERVA outdoor court and club building' },
    { image: servaCourtLines, alt: 'Close-up of the blue court surface and line markings' },
    { image: servaLogoSign, alt: 'SERVA sign on the club building' },
    { image: servaPickleballGear, alt: 'Pickleball paddle and yellow balls on the court' },
    { image: servaTableTennis, alt: 'Indoor table tennis room at SERVA' },
    { image: servaPadelCourts, alt: 'Outdoor blue courts at SERVA' },
    { image: servaReception, alt: 'SERVA reception desk and racket display' },
    { image: servaLounge, alt: 'Club lounge with a view of the courts' },
  ],
  testimonials: [
    { quote: { en: 'The late hours are a game changer. I can actually play after work without rushing.', ar: 'المواعيد الليلية غيّرت اللعبة. أقدر ألعب بعد الدوام بدون استعجال.' }, name: 'Omar K.', role: 'Padel member', rating: 5 },
    { quote: { en: 'Super clean courts, great lighting, and the booking flow is ridiculously easy.', ar: 'الملاعب نظيفة جدًا، الإضاءة ممتازة، والحجز سهل بشكل لا يصدق.' }, name: 'Dana H.', role: 'Tennis member', rating: 5 },
    { quote: { en: 'Perfect place for a social night. We came for one game and stayed for three.', ar: 'مكان مثالي لليلة اجتماعية. جئنا لمباراة واحدة وبقينا لثلاث.' }, name: 'Yazan A.', role: 'Community player', rating: 5 },
    { quote: { en: 'It finally feels like Amman has a racket club with a proper premium vibe.', ar: 'أخيرًا أشعر أن عمّان لديها نادي راكيت بأجواء فاخرة فعلًا.' }, name: 'Lina S.', role: 'Regular member', rating: 5 },
  ],
  events: [
    { tag: { en: 'TOURNAMENTS', ar: 'بطولات' }, title: { en: 'Weekend brackets.', ar: 'بطولات نهاية الأسبوع.' }, body: { en: 'Competitive formats, friendly energy, real bragging rights.', ar: 'منافسات قوية، أجواء ودية، وحق مشروع بالتفاخر.' } },
    { tag: { en: 'COACHING', ar: 'تدريب' }, title: { en: 'Level up.', ar: 'طوّر مستواك.' }, body: { en: 'Private sessions and group coaching for every level.', ar: 'جلسات خاصة وتدريب جماعي لكل المستويات.' } },
    { tag: { en: 'SOCIAL LEAGUES', ar: 'دوريات اجتماعية' }, title: { en: 'Meet your next rival.', ar: 'قابل منافسك القادم.' }, body: { en: 'Weekly leagues designed around community, not just results.', ar: 'دوريات أسبوعية مبنية على المجتمع، وليس النتائج فقط.' } },
  ],
  faq: [
    { q: { en: 'What is the cancellation policy?', ar: 'ما هي سياسة الإلغاء؟' }, a: { en: 'Placeholder policy: cancel or reschedule up to 6 hours before your slot without a fee.', ar: 'سياسة مؤقتة: يمكنك الإلغاء أو إعادة الجدولة حتى 6 ساعات قبل الموعد دون رسوم.' } },
    { q: { en: 'Can I rent equipment?', ar: 'هل تتوفر خدمة استئجار المعدات؟' }, a: { en: 'Yes — placeholder rental options will include rackets, balls, and basic accessories at reception.', ar: 'نعم — ستشمل خيارات الاستئجار المؤقتة مضارب وكرات وإكسسوارات أساسية من الاستقبال.' } },
    { q: { en: 'How far ahead can I book?', ar: 'إلى أي مدى يمكنني الحجز مسبقًا؟' }, a: { en: 'Up to 7 days ahead for standard bookings, with recurring slots available for members.', ar: 'حتى 7 أيام مسبقًا للحجوزات العادية، مع مواعيد متكررة للأعضاء.' } },
    { q: { en: 'How do I pay?', ar: 'كيف يتم الدفع؟' }, a: { en: 'The frontend is ready for secure online payment. The current booking MVP can still use the existing club payment flow.', ar: 'الواجهة جاهزة للدفع الإلكتروني الآمن، ويمكن لنظام الحجز الحالي الاستمرار على آلية الدفع الموجودة في النادي.' } },
    { q: { en: 'What are the opening hours?', ar: 'ما هي ساعات العمل؟' }, a: { en: 'Every day from 8:00 AM until 2:00 AM.', ar: 'يوميًا من الساعة 8 صباحًا حتى 2 صباحًا.' } },
  ],
}
