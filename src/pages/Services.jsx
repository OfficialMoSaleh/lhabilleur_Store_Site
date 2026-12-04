import React, { useState } from 'react';
import Helmet from '../components/Helmet/Helmet';
import CommonSection from '../components/Ui/CommonSection';
import { Container, Row, Col } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { submitMessage } from '../services/messageService';
import '../styles/services.css';
import useLanguage from '../custom-hooks/useLanguage';

const signatureServices = [
  {
    icon: 'ri-pencil-ruler-2-line',
    title: '3D Spatial Planning & Styling',
    titleAr: 'تخطيط وتنسيق المساحات ثلاثي الأبعاد',
    descAr: 'تعاون مباشرة مع أحد كبار منسقي الديكور لدينا؛ نحوّل مخططات منزلك إلى تصورات ثلاثية الأبعاد مفصلة، مع لوحات خامات متناغمة وإرشادات للإضاءة.',
    perksAr: [
      'محاكاة شاملة ثلاثية الأبعاد للتوزيع',
      'صندوق عينات خامات مختار يصلك حتى باب منزلك',
      'وصول حصري إلى لوحات ألوان الأرشيف',
    ],
    desc: 'Collaborate one-on-one with a senior interior curator. We translate your architectural floor plans into detailed 3D spatial renders, harmonious material palettes, and lighting guidance.',
    perks: [
      'Comprehensive 3D layout simulation',
      'Curated tactile sample box delivered to your door',
      'Exclusive access to archival color palettes',
    ],
  },
  {
    icon: 'ri-scissors-2-line',
    title: 'Made-to-Measure Customization',
    titleAr: 'تفصيل حسب المقاس',
    descAr: 'حين لا تكفي المقاسات القياسية، يصنع حرفيونا قطعاً خاصة بك. عدّل أطوال الأرائك المقطعية، واختر من أكثر من 80 نوعاً من الجلود الإيطالية كاملة الحبيبات، أو اطلب صبغات خشب مخصصة.',
    perksAr: [
      'مقاسات مخصصة بدقة السنتيمتر',
      'أكثر من 80 خياراً أوروبياً من البوكليه والمخمل والجلد',
      'شهادة أصالة من الأتيليه موقّعة يدوياً',
    ],
    desc: 'When standard dimensions do not suffice, our master artisans craft bespoke pieces. Modify sectional lengths, select from 80+ Italian full-grain leathers, or request custom wood timber stains.',
    perks: [
      'Custom sizing down to the centimeter',
      '80+ European bouclé, velvet, & leather options',
      'Hand-signed Atelier Certificate of Authenticity',
    ],
  },
  {
    icon: 'ri-truck-line',
    title: 'White-Glove Premier Delivery',
    titleAr: 'التوصيل المؤمّن المميز',
    descAr: 'يوصل فريقنا المتخصص قطعتك بأمان مباشرة إلى الغرفة التي تختارها، ويتولى فكّ التغليف والتركيب بدقة، ثم يزيل جميع مواد التغليف بمسؤولية.',
    perksAr: [
      'موعد توصيل محدد خلال نافذة مدتها ساعتان',
      'وضع القطعة في مكانها داخل المنزل وتركيبها بالكامل',
      'جمع مواد التغليف وإعادة تدويرها بشكل صديق للبيئة',
    ],
    desc: 'Our specialized white-glove transport team safely delivers your piece directly into your room of choice, handles all necessary precision unboxing & assembly, and removes all packaging responsibly.',
    perks: [
      'Scheduled 2-hour delivery appointment window',
      'In-home room placement & complete assembly',
      'Eco-conscious packaging collection & recycling',
    ],
  },
  {
    icon: 'ri-shield-check-line',
    title: 'Atelier Care & Lifetime Guarantee',
    titleAr: 'رعاية الأتيليه وضمان مدى الحياة',
    descAr: 'نقف خلف كل وصلة وغرزة صُنعت يدوياً. استفد من ضمان الهيكل، وأطقم العناية السنوية المجانية بالجلد، ورعاية ترميمية متخصصة طوال عمر قطعتك.',
    perksAr: [
      'ضمان 10 سنوات على الهيكل الداخلي',
      'طقم عناية سنوي مجاني من الكونسيرج',
      'أولوية مباشرة لدى كبار حرفيي الإصلاح',
    ],
    desc: 'We stand by every handcrafted join and stitch. Benefit from structural frame guarantees, complimentary annual leather conditioning kits, and specialized restorative care for the lifetime of your piece.',
    perks: [
      '10-Year structural internal frame warranty',
      'Complimentary annual conditioning concierge kit',
      'Direct priority access to master repair craftsmen',
    ],
  },
];

const processSteps = [
  {
    step: '01',
    title: 'Consultation',
    titleAr: 'الاستشارة',
    descAr: 'شارك مخططات منزلك وتطلعاتك الجمالية واحتياجات أسلوب حياتك مع كبير منسقي التصميم لدينا.',
    desc: 'Share your floor plans, aesthetic desires, and lifestyle needs with our senior design curator.',
  },
  {
    step: '02',
    title: '3D Curation',
    titleAr: 'التنسيق ثلاثي الأبعاد',
    descAr: 'احصل على تصورات ثلاثية الأبعاد مخصصة، وعينات أقمشة، وتوصيات لتناغم الإضاءة.',
    desc: 'Receive tailored 3D renders, fabric swatches, and lighting harmony recommendations.',
  },
  {
    step: '03',
    title: 'Artisan Craft',
    titleAr: 'الصناعة الحرفية',
    descAr: 'تُصنع القطع التي تختارها يدوياً في أتيليهاتنا من أخشاب صلبة معتمدة وأقمشة نبيلة.',
    desc: 'Your chosen pieces are handcrafted in our ateliers using certified hardwoods and noble fabrics.',
  },
  {
    step: '04',
    title: 'White-Glove Arrival',
    titleAr: 'الوصول المؤمّن',
    descAr: 'نوصل قطعك ونركّبها بسلاسة داخل منزلك عبر فريق التوصيل المؤمّن لدينا.',
    desc: 'Delivered and assembled seamlessly inside your residence by our white-glove transport crew.',
  },
];

const Services = () => {
  const { lang, tr } = useLanguage();
  const isAr = lang === 'ar';
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    spaceType: 'Living Room / Salon',
    consultationMode: 'Cairo Flagship Showroom (Zamalek)',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error(tr('Please provide your name and email address.', 'يرجى إدخال اسمك وبريدك الإلكتروني.'));
      return;
    }

    setIsSubmitting(true);
    try {
      await submitMessage('consultation', formData);
      toast.success(
        tr(
          'Thank you! Your VIP consultation request has been received. Our Senior Concierge will contact you within 24 hours.',
          'شكراً لك! تم استلام طلب الاستشارة الخاصة، وسيتواصل معك كبير الكونسيرج خلال 24 ساعة.'
        )
      );
      setFormData({
        name: '',
        email: '',
        phone: '',
        spaceType: 'Living Room / Salon',
        consultationMode: 'Cairo Flagship Showroom (Zamalek)',
        message: '',
      });
    } catch (err) {
      console.error('Failed to send request:', err);
      toast.error(tr('Could not send your request. Please try again in a moment.', 'تعذّر إرسال طلبك. يرجى المحاولة مرة أخرى بعد قليل.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Helmet title={tr('Bespoke Interior Services & Concierge', 'خدمات الأتيليه الخاصة والكونسيرج')}>
      <CommonSection title={isAr ? "خدمات الأتيليه الخاصة" : "Bespoke Atelier Services"} />

      {/* Hero Section */}
      <section className="services__hero-section">
        <Container>
          <span className="about__section-badge">{isAr ? 'تصميم وتنسيق خاص' : 'Atelier Tailoring & Curation'}</span>
          <h2 className="fw-bold mb-3" style={{ color: 'var(--primary-color)', fontSize: '2.5rem' }}>
            {isAr ? 'ارتقِ بمساحتك فوق المألوف' : 'Elevate Your Sanctuary Beyond the Ordinary'}
          </h2>
          <p className="text-muted mx-auto mb-0" style={{ maxWidth: '680px', fontSize: '1.05rem', lineHeight: '1.7' }}>
            {isAr
              ? 'من التخطيط المعماري ثلاثي الأبعاد والتفصيل حسب الطلب إلى التوصيل المؤمّن والرعاية مدى الحياة.'
              : 'From private architectural styling and custom millimeter-tailoring to white-glove assembly and lifetime care, experience the full measure of atelier luxury.'}
          </p>
        </Container>
      </section>

      {/* 4 Signature Services */}
      <section className="py-5 bg-white">
        <Container className="py-4">
          <Row className="g-4">
            {signatureServices.map((service, idx) => (
              <Col key={idx} lg="6" md="12">
                <div className="services__card">
                  <div className="services__icon-box">
                    <i className={service.icon}></i>
                  </div>
                  <h4 className="services__title">{tr(service.title, service.titleAr)}</h4>
                  <p className="services__desc">{tr(service.desc, service.descAr)}</p>
                  <ul className="services__perks">
                    {(isAr ? service.perksAr : service.perks).map((perk, pIdx) => (
                      <li key={pIdx}>
                        <i className="ri-check-line"></i>
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* How It Works Steps */}
      <section className="py-5 bg-light border-top border-bottom">
        <Container className="py-4">
          <div className="text-center mb-5">
            <span className="about__section-badge">{isAr ? 'الرحلة' : 'The Journey'}</span>
            <h2 className="fw-bold" style={{ color: 'var(--primary-color)' }}>
              {isAr ? 'كيف يعمل الكونسيرج الخاص بنا' : 'How Our Private Concierge Works'}
            </h2>
            <p className="text-muted mx-auto" style={{ maxWidth: '600px' }}>
              {isAr ? 'خطوات متكاملة من الفكرة الأولى حتى التركيب في منزلك.' : 'A seamless, personalized progression from initial sketch to final white-glove placement.'}
            </p>
          </div>

          <div className="services__process-grid">
            {processSteps.map((step, idx) => (
              <div key={idx} className="services__step-box">
                <div className="services__step-number">{step.step}</div>
                <h5 className="services__step-title">{tr(step.title, step.titleAr)}</h5>
                <p className="services__step-desc">{tr(step.desc, step.descAr)}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Booking Form Section */}
      <section className="services__booking-section">
        <Container>
          <Row className="justify-content-center">
            <Col lg="8" md="10">
              <div className="services__form-card">
                <div className="services__form-header text-center">
                  <span className="about__section-badge">{isAr ? 'استشارة خاصة' : 'VIP Consultation'}</span>
                  <h3 className="fw-bold mb-2" style={{ color: 'var(--primary-color)' }}>
                    {isAr ? 'احجز جلسة تنسيق داخلي' : 'Request an Interior Styling Session'}
                  </h3>
                  <p className="text-muted">
                    {tr(
                      'Schedule a private appointment with our senior design curator at our boutique or via virtual video walkthrough.',
                      'حدد موعداً خاصاً مع كبير منسقي التصميم لدينا في صالة العرض أو عبر جولة افتراضية بالفيديو.'
                    )}
                  </p>
                </div>

                <form onSubmit={handleSubmit}>
                  <Row className="g-3">
                    <Col md="6">
                      <div className="services__form-group">
                        <label>{tr('Full Name *', 'الاسم الكامل *')}</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder={tr('e.g. Lady Katherine Vance', 'مثال: ليلى منصور')}
                          required
                        />
                      </div>
                    </Col>

                    <Col md="6">
                      <div className="services__form-group">
                        <label>{tr('Email Address *', 'البريد الإلكتروني *')}</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="client@luxuryresidence.com"
                          required
                        />
                      </div>
                    </Col>

                    <Col md="6">
                      <div className="services__form-group">
                        <label>{tr('Direct Phone / WhatsApp', 'الهاتف المباشر / واتساب')}</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+20 100 000 0000"
                        />
                      </div>
                    </Col>

                    <Col md="6">
                      <div className="services__form-group">
                        <label>{tr('Space Type', 'نوع المساحة')}</label>
                        <select
                          name="spaceType"
                          value={formData.spaceType}
                          onChange={handleChange}
                        >
                          <option value="Living Room / Salon">{tr('Living Room / Salon', 'غرفة المعيشة / الصالون')}</option>
                          <option value="Penthouse Residence">{tr('Penthouse Residence', 'شقة بنتهاوس')}</option>
                          <option value="Executive Home Office">{tr('Executive Home Office', 'مكتب منزلي تنفيذي')}</option>
                          <option value="Master Bedroom Suite">{tr('Master Bedroom Suite', 'جناح غرفة النوم الرئيسية')}</option>
                          <option value="Full Villa Architectural Project">{tr('Full Villa Architectural Project', 'مشروع معماري لفيلا كاملة')}</option>
                          <option value="Commercial / Boutique Hospitality">{tr('Commercial / Boutique Hospitality', 'مشروع تجاري / فندق بوتيك')}</option>
                        </select>
                      </div>
                    </Col>

                    <Col md="12">
                      <div className="services__form-group">
                        <label>{tr('Preferred Consultation Mode & Location', 'طريقة الاستشارة والمكان المفضّل')}</label>
                        <select
                          name="consultationMode"
                          value={formData.consultationMode}
                          onChange={handleChange}
                        >
                          <option value="Cairo Flagship Showroom (Zamalek)">
                            {tr('Cairo Flagship Showroom (Zamalek, Cairo)', 'صالة العرض الرئيسية في القاهرة (الزمالك، القاهرة)')}
                          </option>
                          <option value="Paris Flagship (Place Vendôme)">
                            {tr('Paris Flagship (Place Vendôme, Paris)', 'صالة العرض الرئيسية في باريس (بلاس فاندوم، باريس)')}
                          </option>
                          <option value="Dubai Salon (d3 Design District)">
                            {tr('Dubai Salon (d3 Design District)', 'صالون دبي (حي دبي للتصميم d3)')}
                          </option>
                          <option value="Virtual Private Video Walkthrough">
                            {tr('Virtual Private Video Walkthrough (Global)', 'جولة خاصة افتراضية بالفيديو (من أي مكان)')}
                          </option>
                        </select>
                      </div>
                    </Col>

                    <Col md="12">
                      <div className="services__form-group">
                        <label>{tr('Project Details & Desired Aesthetic (Optional)', 'تفاصيل المشروع والطابع المطلوب (اختياري)')}</label>
                        <textarea
                          rows="4"
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          placeholder={tr('Share approximate room dimensions, preferred colors, or timelines...', 'شاركنا الأبعاد التقريبية للغرفة أو الألوان المفضلة أو الجدول الزمني...')}
                        ></textarea>
                      </div>
                    </Col>

                    <Col md="12" className="text-center mt-3">
                      <button
                        type="submit"
                        className="buy__btn w-100 py-3"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <span>
                            <i className="ri-loader-4-line ri-spin me-2"></i> {tr('Confirming VIP Booking...', 'جارٍ تأكيد الحجز...')}
                          </span>
                        ) : (
                          <span>
                            <i className="ri-calendar-check-line me-2"></i> {tr('Book Atelier Consultation', 'احجز استشارة الأتيليه')}
                          </span>
                        )}
                      </button>
                      <small className="d-block text-muted mt-2">
                        {tr('Complimentary service', 'خدمة مجانية')} &bull; {tr('Non-binding', 'دون أي التزام')} &bull; {tr('Strictly confidential', 'سرية تامة')}
                      </small>
                    </Col>
                  </Row>
                </form>
              </div>
            </Col>
          </Row>
        </Container>
      </section>
    </Helmet>
  );
};

export default Services;
