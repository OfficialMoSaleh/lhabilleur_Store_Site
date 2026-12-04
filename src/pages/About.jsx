import React from 'react';
import Helmet from '../components/Helmet/Helmet';
import CommonSection from '../components/Ui/CommonSection';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import '../styles/about.css';
import bedroomImg from '../assets/images/bedroom.jpg';
import useLanguage from '../custom-hooks/useLanguage';

const materials = [
  {
    icon: 'ri-leaf-line',
    title: 'Kiln-Dried Hardwood',
    titleAr: 'أخشاب صلبة مجففة بالأفران',
    text: 'Sustainably harvested European ash and FSC-certified solid oak, kiln-dried to eliminate tension and guarantee lifelong dimensional stability.',
    textAr: 'خشب الدردار الأوروبي من مصادر مستدامة وخشب البلوط الصلب المعتمد من FSC، مجفف بالأفران للتخلص من الإجهاد وضمان ثبات أبعاده مدى الحياة.',
    origin: 'FSC® Certified Forestry &bull; France & Austria',
    originAr: 'غابات معتمدة من FSC® &bull; فرنسا والنمسا',
  },
  {
    icon: 'ri-t-shirt-air-line',
    title: 'Heritage Bouclé & Velvet',
    titleAr: 'بوكليه ومخمل عريق',
    text: 'Textured natural wool bouclés and Belgian cotton velvets dyed with organic botanical pigments, yielding incomparable softness and enduring resilience.',
    textAr: 'بوكليه من الصوف الطبيعي ومخمل قطني بلجيكي مصبوغ بأصباغ نباتية عضوية، لنعومة لا تُضاهى ومتانة تدوم.',
    origin: 'Textile Mills &bull; Flanders, Belgium',
    originAr: 'مصانع النسيج &bull; فلاندرز، بلجيكا',
  },
  {
    icon: 'ri-shield-star-line',
    title: 'Full-Grain Tuscan Leathers',
    titleAr: 'جلود توسكانية كاملة الحبيبات',
    text: 'Supple hides treated with traditional vegetable tanning, allowing the patina to develop a rich, personal story over decades of daily intimacy.',
    textAr: 'جلود ناعمة مدبوغة بالدباغة النباتية التقليدية، تكتسب مع السنين لمعة غنية تحكي قصة شخصية عبر عقود من الاستخدام اليومي.',
    origin: 'Artisanal Tanneries &bull; Veneto & Tuscany, Italy',
    originAr: 'مدابغ حرفية &bull; فينيتو وتوسكانا، إيطاليا',
  },
  {
    icon: 'ri-time-line',
    title: 'Horological Precision',
    titleAr: 'دقة صناعة الساعات',
    text: 'Hand-polished surgical 316L stainless steel, sapphire crystal dials, and Swiss-grade internal calibers crafted for perpetual accuracy.',
    textAr: 'فولاذ جراحي 316L مصقول يدوياً، وموانئ من كريستال الياقوت، وآليات داخلية بمعايير سويسرية لدقة لا تنقطع.',
    origin: 'Horology Ateliers &bull; Jura Mountains, Switzerland',
    originAr: 'أتيليهات الساعات &bull; جبال الجورا، سويسرا',
  },
];

const milestones = [
  {
    year: '2016',
    title: 'The Paris Workshop',
    titleAr: 'ورشة باريس',
    descAr: 'تأسسنا كاستوديو للتصميم الخاص في الدائرة الثالثة بباريس، نصنع المقاعد والأرائك حسب الطلب للمساكن الخاصة.',
    desc: 'Founded as a bespoke studio in the 3rd arrondissement of Paris, crafting custom chairs and sofas for private residences.',
  },
  {
    year: '2019',
    title: 'Architectural Expansion',
    titleAr: 'التوسع المعماري',
    descAr: 'أطلقنا مجموعتنا المميزة من المعدن والخشب الصلب بطابع بسيط، والتي نالت جائزة الحرفية الأوروبية في التصميم.',
    desc: 'Introduced our signature minimalist metal and solid timber collection, awarded the European Design Craftsmanship Honor.',
  },
  {
    year: '2022',
    title: 'Horology & Living',
    titleAr: 'الساعات وأسلوب الحياة',
    descAr: 'توسعنا نحو إكسسوارات المنزل وساعات المكاتب الدقيقة، لنمزج العمارة بالميكانيكا الدقيقة.',
    desc: 'Expanded into horological living accessories and precision study timepieces, marrying architecture with precision mechanics.',
  },
  {
    year: '2026',
    title: 'Global Flagship Salons',
    titleAr: 'صالات العرض الرئيسية حول العالم',
    descAr: 'حضور مباشر للأتيليه في باريس وميلانو والقاهرة ودبي، مع تصميم داخلي خاص وتوصيل مؤمّن حول العالم.',
    desc: 'Direct atelier presence in Paris, Milan, Cairo, and Dubai, delivering white-glove bespoke interiors across the globe.',
  },
];

const About = () => {
  const { lang, tr } = useLanguage();
  const isAr = lang === 'ar';
  return (
    <Helmet title={tr('The Atelier & Heritage', 'الأتيليه والتراث')}>
      <CommonSection title={isAr ? "الأتيليه والتراث" : "The Atelier & Heritage"} />

      {/* Hero Story Section */}
      <section className="about__hero-section">
        <Container>
          <Row className="align-items-center g-5">
            <Col lg="6">
              <span className="about__hero-subtitle">{isAr ? 'فلسفتنا' : 'Our Philosophy'}</span>
              <h2 className="about__hero-title">
                {isAr ? 'تصميم خالد، خامات صادقة، وحرفية متقنة.' : 'Timeless Form, Honest Material, Unhurried Craft.'}
              </h2>
              <p className="about__hero-lead mb-4">
                {isAr ? (
                  <>في <strong>لابييه</strong>، نرى المساحات الداخلية ليس مجرد غرف، بل ملاذات للسكينة والجمال والذكريات الدائمة.</>
                ) : (
                  <>At <strong>L’HABILLEUR</strong>, we view interior spaces not merely as rooms, but as sanctuaries of stillness, beauty, and intimate memory.</>
                )}
              </p>
              <p className="text-muted mb-4">
                {isAr
                  ? 'كل قطعة تُصنع بشغف معماري ودفء طبيعي، بعيداً عن الصيحات المؤقتة، بالتعاون مع أمهر الحرفيين لتبقى وتُورّث.'
                  : 'Every silhouette is born from deep reverence for architectural discipline and tactile warmth. We consciously reject seasonal trends in favor of enduring sculptural honesty. By partnering with master joiners, tanners, and clockmakers who have perfected their arts across generations, we produce objects meant to be treasured and passed down.'}
              </p>
              <div className="d-flex gap-3 flex-wrap">
                <Link to="/shop" className="buy__btn">
                  {isAr ? 'استكشف المجموعة' : 'Explore The Collection'}
                </Link>
                <Link to="/lookbook" className="btn btn-outline-dark px-4 py-2" style={{ borderRadius: 'var(--radius-btn)', fontWeight: '600' }}>
                  {isAr ? 'عرض المساحات المختارة' : 'View Editorial Spaces'} {isAr ? '←' : '→'}
                </Link>
              </div>
            </Col>

            <Col lg="6">
              <div className="about__hero-img-box">
                <img src={bedroomImg} alt={tr("L'Habilleur Atelier interior space", 'مساحة داخلية من أتيليه لابييه')} />
                <div className="about__hero-badge">
                  <span>{tr('Certified Heritage', 'تراث معتمد')}</span>
                  <strong>{tr('100% Handcrafted Artisanal Standard', 'صناعة يدوية حرفية 100%')}</strong>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Craftsmanship & Materials Section */}
      <section className="about__materials-section text-center">
        <Container>
          <span className="about__section-badge">{tr('Ethical Integrity', 'نزاهة أخلاقية')}</span>
          <h2 className="about__section-title">{tr('The Materials of Sanctuary', 'خامات الملاذ')}</h2>
          <p className="about__section-desc">
            {tr(
              'We source our noble woods, hides, and metals strictly from certified ecological suppliers who share our uncompromising standards of purity.',
              'نختار أخشابنا وجلودنا ومعادننا النبيلة حصرياً من موردين بيئيين معتمدين يشاركوننا معاييرنا الصارمة للنقاء.'
            )}
          </p>

          <Row className="g-4 text-start">
            {materials.map((mat, idx) => (
              <Col key={idx} lg="3" md="6">
                <div className="about__material-card">
                  <div className="about__material-icon">
                    <i className={mat.icon}></i>
                  </div>
                  <h4 className="about__material-title">{tr(mat.title, mat.titleAr)}</h4>
                  <p className="about__material-text">{tr(mat.text, mat.textAr)}</p>
                  <div className="about__material-origin" dangerouslySetInnerHTML={{ __html: tr(mat.origin, mat.originAr) }}></div>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Quote / Atelier Manifesto */}
      <section className="about__quote-section">
        <Container>
          <div className="about__quote-wrapper">
            <i className="ri-double-quotes-l about__quote-icon"></i>
            <p className="about__quote-text">
              {tr(
                '"We do not design furniture to fill an empty room. We design quiet centerpieces that quiet the mind and elevate everyday human presence."',
                '«لا نصمم الأثاث لملء غرفة فارغة، بل نصمم قطعاً هادئة تمنح العقل سكينة وترتقي بالحضور الإنساني في كل يوم.»'
              )}
            </p>
            <div className="about__quote-author">{tr('Jean-Luc Moreau', 'جان-لوك مورو')}</div>
            <div className="about__quote-role">{tr('Head of Atelier Architecture', 'رئيس العمارة في الأتيليه')} &bull; {tr('Paris', 'باريس')}</div>
          </div>
        </Container>
      </section>

      {/* Historical Milestones */}
      <section className="about__timeline-section">
        <Container>
          <div className="text-center">
            <span className="about__section-badge">{tr('Atelier History', 'تاريخ الأتيليه')}</span>
            <h2 className="about__section-title">{tr('A Decade of Architectural Purity', 'عقد من النقاء المعماري')}</h2>
            <p className="about__section-desc">
              {tr(
                'From an artisanal Parisian workshop to an international luxury presence serving private villas, penthouses, and boutique hotels.',
                'من ورشة حرفية في باريس إلى حضور عالمي فاخر يخدم الفيلات الخاصة والبنتهاوس والفنادق البوتيك.'
              )}
            </p>
          </div>

          <div className="about__timeline-grid">
            {milestones.map((item, idx) => (
              <div key={idx} className="about__timeline-card">
                <div className="about__timeline-year">{item.year}</div>
                <h5 className="about__timeline-title">{tr(item.title, item.titleAr)}</h5>
                <p className="about__timeline-desc">{tr(item.desc, item.descAr)}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Atelier Tour CTA */}
      <section className="py-5 bg-white border-top">
        <Container className="text-center py-4">
          <h3 className="fw-bold mb-3" style={{ color: 'var(--primary-color)' }}>
            {tr('Experience the Atelier in Person', 'عِش تجربة الأتيليه بنفسك')}
          </h3>
          <p className="text-muted mb-4 mx-auto" style={{ maxWidth: '600px' }}>
            {tr(
              'Book a private one-on-one session at our Cairo, Paris, Milan, or Dubai showrooms with a senior interior curator.',
              'احجز جلسة خاصة مع أحد كبار منسقي الديكور في صالات عرضنا في القاهرة أو باريس أو ميلانو أو دبي.'
            )}
          </p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/contact" className="buy__btn">
              <i className="ri-map-pin-line me-1"></i> {tr('View Showrooms & Concierge', 'صالات العرض والكونسيرج')}
            </Link>
            <Link to="/services" className="btn btn-outline-dark px-4 py-2" style={{ borderRadius: 'var(--radius-btn)', fontWeight: '600' }}>
              {tr('Bespoke Interior Services', 'خدمات التصميم الداخلي الخاصة')}
            </Link>
          </div>
        </Container>
      </section>
    </Helmet>
  );
};

export default About;
