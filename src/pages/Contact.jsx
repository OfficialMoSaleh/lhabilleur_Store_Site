import React, { useState } from 'react';
import Helmet from '../components/Helmet/Helmet';
import CommonSection from '../components/Ui/CommonSection';
import { Container, Row, Col } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { submitMessage } from '../services/messageService';
import '../styles/contact.css';
import useLanguage from '../custom-hooks/useLanguage';

const showrooms = [
  {
    city: 'Cairo Boutique',
    cityAr: 'بوتيك القاهرة',
    region: 'Zamalek Atelier',
    regionAr: 'أتيليه الزمالك',
    address: '22 El-Gezira Street, Zamalek, Cairo, Egypt',
    addressAr: '22 شارع الجزيرة، الزمالك، القاهرة، مصر',
    phone: '+20 (2) 2123-4567',
    hours: 'Sun – Thu: 10:00 AM – 9:00 PM • Fri – Sat: 1:00 PM – 10:00 PM',
    hoursAr: 'الأحد – الخميس: 10:00 ص – 9:00 م • الجمعة – السبت: 1:00 م – 10:00 م',
    type: 'Flagship Showroom & Material Lab',
    typeAr: 'صالة العرض الرئيسية ومعمل الخامات',
  },
  {
    city: 'Paris Flagship',
    cityAr: 'الفرع الرئيسي في باريس',
    region: '1er Arrondissement',
    regionAr: 'الدائرة الأولى',
    address: '14 Place Vendôme, 75001 Paris, France',
    addressAr: '14 ساحة فاندوم، 75001 باريس، فرنسا',
    phone: '+33 1 42 68 55 00',
    hours: 'Mon – Sat: 10:30 AM – 7:30 PM • Closed Sundays',
    hoursAr: 'الإثنين – السبت: 10:30 ص – 7:30 م • مغلق أيام الأحد',
    type: 'Heritage Studio & Private Salon',
    typeAr: 'استوديو التراث والصالون الخاص',
  },
  {
    city: 'Milan Studio',
    cityAr: 'استوديو ميلانو',
    region: 'Quadrilatero della Moda',
    regionAr: 'حي الموضة الذهبي',
    address: 'Via Montenapoleone 8, 20121 Milano, Italy',
    addressAr: '8 شارع مونتينابوليوني، 20121 ميلانو، إيطاليا',
    phone: '+39 02 7600 4411',
    hours: 'Mon – Sat: 10:00 AM – 8:00 PM',
    hoursAr: 'الإثنين – السبت: 10:00 ص – 8:00 م',
    type: 'Architectural Curation & Materials Lab',
    typeAr: 'تنسيق معماري ومعمل الخامات',
  },
  {
    city: 'Dubai Salon',
    cityAr: 'صالون دبي',
    region: 'Dubai Design District',
    regionAr: 'حي دبي للتصميم',
    address: 'Building 4, Ground Floor, d3, Dubai, UAE',
    addressAr: 'مبنى 4، الطابق الأرضي، حي دبي للتصميم d3، دبي، الإمارات',
    phone: '+971 4 455 8899',
    hours: 'Daily: 10:00 AM – 10:00 PM',
    hoursAr: 'يومياً: 10:00 ص – 10:00 م',
    type: 'Luxury Penthouse Curation Suite',
    typeAr: 'جناح تنسيق البنتهاوس الفاخر',
  },
];

const faqs = [
  {
    q: 'What does your White-Glove In-Home Delivery include?',
    qAr: 'ماذا تشمل خدمة التوصيل المؤمّن داخل المنزل؟',
    a: 'Our White-Glove service includes scheduled appointment delivery by two uniformed specialists who carry the piece into your designated room, unbox, assemble, and position it to your satisfaction, followed by complete removal and recycling of all packing materials.',
    aAr: 'تشمل الخدمة التوصيل في موعد محدد مسبقاً بواسطة متخصصَين اثنين يحملان القطعة إلى الغرفة التي تختارها، ثم يفكّان التغليف ويجمّعانها ويضعانها في المكان الذي يرضيك، مع إزالة جميع مواد التغليف وإعادة تدويرها بالكامل.',
  },
  {
    q: 'Can I request custom dimensions or specific leather/fabric colors?',
    qAr: 'هل يمكنني طلب مقاسات خاصة أو ألوان محددة للجلد أو القماش؟',
    a: 'Absolutely. As an authentic atelier, our craftsmen frequently build made-to-measure pieces. You can alter sofa lengths, specify bespoke wood finishes (walnut, ash, smoked oak), and choose from over 80 European textiles and Tuscan leathers.',
    aAr: 'بالتأكيد. بصفتنا أتيليه أصيلاً، يصنع حرفيونا القطع حسب المقاس باستمرار. يمكنك تعديل طول الكنبة، واختيار تشطيبات خشب خاصة (الجوز، الدردار، البلوط المدخّن)، والاختيار من بين أكثر من 80 قماشاً أوروبياً وجلداً توسكانياً.',
  },
  {
    q: 'What guarantees and trial periods do you offer?',
    qAr: 'ما الضمانات وفترات التجربة التي تقدمونها؟',
    a: 'Every handcrafted structural frame carries a 10-year atelier warranty. We also offer a 30-day in-home trial period for all catalog collection pieces to ensure complete harmony within your residence.',
    aAr: 'يأتي كل هيكل مصنوع يدوياً بضمان من الأتيليه لمدة 10 سنوات. كما نقدم فترة تجربة منزلية لمدة 30 يوماً لجميع قطع الكتالوج لنضمن انسجامها التام مع منزلك.',
  },
  {
    q: 'Do you deliver across Egypt and internationally?',
    qAr: 'هل توفرون التوصيل داخل مصر وخارجها؟',
    a: 'Yes. We offer direct express white-glove transport across Greater Cairo, Alexandria, Giza, and coastal residences, as well as insured priority international freight to the GCC and Europe.',
    aAr: 'نعم. نوفر توصيلاً مؤمّناً سريعاً ومباشراً في القاهرة الكبرى والإسكندرية والجيزة والمنازل الساحلية، إضافة إلى شحن دولي مؤمّن بأولوية إلى دول الخليج وأوروبا.',
  },
];

const Contact = () => {
  const { lang, tr, localize } = useLanguage();
  const isAr = lang === 'ar';
  const [activeFaq, setActiveFaq] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSending, setIsSending] = useState(false);

  const toggleFaq = (idx) => {
    setActiveFaq(activeFaq === idx ? null : idx);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error(tr('Please fill in all required fields.', 'يرجى ملء جميع الحقول المطلوبة.'));
      return;
    }

    setIsSending(true);
    try {
      await submitMessage('contact', formData);
      toast.success(
        tr(
          `Thank you, ${formData.name}! Your message has been routed to our Senior Concierge desk.`,
          `شكراً لك يا ${formData.name}! تم تحويل رسالتك إلى مكتب كبار الكونسيرج.`
        )
      );
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      console.error('Failed to send message:', err);
      toast.error(tr('Could not send your message. Please try again in a moment.', 'تعذّر إرسال رسالتك. يرجى المحاولة مرة أخرى بعد قليل.'));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Helmet title={tr("Global Showrooms & Concierge", "صالات العرض والتواصل")}>
      <CommonSection title={isAr ? "صالات العرض والكونسيرج" : "Showrooms & Concierge"} />

      {/* Hero Section */}
      <section className="contact__hero-section">
        <Container>
          <span className="about__section-badge">{isAr ? 'تواجد الأتيليه' : 'Atelier Presence'}</span>
          <h2 className="fw-bold mb-3" style={{ color: 'var(--primary-color)', fontSize: '2.4rem' }}>
            {isAr ? 'زر صالات العرض أو تواصل معنا مباشرة' : 'Visit Our Salons or Inquire Directly'}
          </h2>
          <p className="text-muted mx-auto mb-0" style={{ maxWidth: '650px', fontSize: '1.05rem', lineHeight: '1.7' }}>
            {isAr
              ? 'استمتع بمعاينة قطعنا المصنوعة يدوياً في صالات القاهرة وباريس وميلانو ودبي، أو تواصل مع فريق الكونسيرج.'
              : 'Experience our artisanal furniture in person at our flagship salons in Cairo, Paris, Milan, and Dubai, or connect with our private concierge team.'}
          </p>
        </Container>
      </section>

      {/* Global Flagship Locations */}
      <section className="py-5 bg-white">
        <Container className="py-4">
          <div className="text-center mb-5">
            <span className="about__section-badge">{isAr ? 'الفروع الرئيسية' : 'Flagship Ateliers'}</span>
            <h3 className="fw-bold" style={{ color: 'var(--primary-color)' }}>
              {isAr ? 'وجهاتنا الدولية' : 'Our International Destinations'}
            </h3>
          </div>

          <Row className="g-4">
            {showrooms.map((room, idx) => (
              <Col key={idx} lg="6" md="6">
                <div className="contact__showroom-card">
                  <span className="contact__city-badge">{localize(room, "region")}</span>
                  <h4 className="contact__city-title">{localize(room, "city")}</h4>
                  
                  <div className="contact__info-row">
                    <i className="ri-map-pin-2-line"></i>
                    <span>{localize(room, 'address')}</span>
                  </div>

                  <div className="contact__info-row">
                    <i className="ri-phone-line"></i>
                    <span dir="ltr">{room.phone}</span>
                  </div>

                  <div className="contact__info-row">
                    <i className="ri-time-line"></i>
                    <span>{localize(room, 'hours')}</span>
                  </div>

                  <div className="mt-3 pt-3 border-top d-flex justify-content-between align-items-center">
                    <span className="small text-muted fw-semibold">{localize(room, "type")}</span>
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(room.address)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="small text-primary fw-bold text-decoration-none"
                    >
                      {tr('Get Directions', 'عرض الاتجاهات')} {isAr ? '←' : '→'}
                    </a>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Concierge Message Form & Direct Hotline */}
      <section className="py-5 bg-light border-top border-bottom">
        <Container className="py-4">
          <Row className="g-5 align-items-center">
            <Col lg="5">
              <div className="pe-lg-4">
                <span className="about__section-badge">{isAr ? 'مساعدة مباشرة' : 'Direct Assistance'}</span>
                <h3 className="fw-bold mb-3" style={{ color: 'var(--primary-color)', fontSize: '2rem' }}>
                  {isAr ? 'خدمة الكونسيرج ورعاية العملاء' : 'Private Concierge & Customer Care'}
                </h3>
                <p className="text-muted mb-4">
                  {isAr
                    ? 'سواء كنت تستفسر عن طلب خاص، مواعيد الشحن، أو مواصفات قطعة معينة، فريقنا في خدمتك دائماً.'
                    : 'Whether inquiring about a bespoke residential commission, delivery schedules, or product specifications, our concierge team is at your immediate service.'}
                </p>

                <div className="d-flex flex-column gap-3 mb-4">
                  <div className="d-flex align-items-center gap-3">
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '10px',
                        background: 'var(--accent-gold-soft)',
                        color: 'var(--accent-gold)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.3rem',
                      }}
                    >
                      <i className="ri-phone-line"></i>
                    </div>
                    <div>
                      <small className="text-muted d-block">{tr('Concierge Hotline', 'الخط الساخن للكونسيرج')}</small>
                      <strong dir="ltr">+20 (2) 2123-4567</strong>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '10px',
                        background: '#e0f2fe',
                        color: '#0284c7',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.3rem',
                      }}
                    >
                      <i className="ri-mail-send-line"></i>
                    </div>
                    <div>
                      <small className="text-muted d-block">{tr('Direct Inquiries', 'الاستفسارات المباشرة')}</small>
                      <strong>concierge@lhabilleur.com</strong>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '10px',
                        background: '#dcfce7',
                        color: '#16a34a',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.3rem',
                      }}
                    >
                      <i className="ri-whatsapp-line"></i>
                    </div>
                    <div>
                      <small className="text-muted d-block">{tr('WhatsApp VIP Desk', 'مكتب واتساب لكبار العملاء')}</small>
                      <strong dir="ltr">+20 10 2123 4567</strong>
                    </div>
                  </div>
                </div>
              </div>
            </Col>

            <Col lg="7">
              <div className="contact__card">
                <h4 className="fw-bold mb-4" style={{ color: 'var(--primary-color)' }}>
                  {tr('Send a Note to the Atelier', 'أرسل رسالة إلى الأتيليه')}
                </h4>

                <form onSubmit={handleSubmit}>
                  <Row className="g-3">
                    <Col md="6">
                      <div className="services__form-group">
                        <label>{tr('Your Name *', 'الاسم *')}</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder={tr('e.g. Alexandre Dumas', 'مثال: أحمد منصور')}
                          required
                        />
                      </div>
                    </Col>

                    <Col md="6">
                      <div className="services__form-group">
                        <label>{tr('Your Email *', 'البريد الإلكتروني *')}</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="you@domain.com"
                          required
                        />
                      </div>
                    </Col>

                    <Col md="12">
                      <div className="services__form-group">
                        <label>{tr('Subject of Inquiry', 'موضوع الاستفسار')}</label>
                        <input
                          type="text"
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          placeholder={tr('Custom size request, shipping question, or appointment...', 'طلب مقاس خاص، سؤال عن الشحن، أو حجز موعد...')}
                        />
                      </div>
                    </Col>

                    <Col md="12">
                      <div className="services__form-group">
                        <label>{tr('Message *', 'الرسالة *')}</label>
                        <textarea
                          rows="4"
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          placeholder={tr('Write your inquiry here...', 'اكتب استفسارك هنا...')}
                          required
                        ></textarea>
                      </div>
                    </Col>

                    <Col md="12">
                      <button
                        type="submit"
                        className="buy__btn w-100 py-3"
                        disabled={isSending}
                      >
                        {isSending ? (
                          <span>
                            <i className="ri-loader-4-line ri-spin me-2"></i> {tr('Transmitting...', 'جارٍ الإرسال...')}
                          </span>
                        ) : (
                          <span>
                            <i className="ri-send-plane-fill me-2"></i> {tr('Send Inquiry to Concierge', 'أرسل الاستفسار إلى الكونسيرج')}
                          </span>
                        )}
                      </button>
                    </Col>
                  </Row>
                </form>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Frequently Answered Inquiries (FAQ) */}
      <section className="py-5 bg-white">
        <Container className="py-4">
          <div className="text-center mb-5">
            <span className="about__section-badge">{tr('Client Knowledge Base', 'دليل العملاء')}</span>
            <h3 className="fw-bold" style={{ color: 'var(--primary-color)' }}>
              {tr('Frequently Answered Inquiries', 'الأسئلة الشائعة')}
            </h3>
          </div>

          <Row className="justify-content-center">
            <Col lg="9">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className={`contact__faq-item ${activeFaq === idx ? 'active' : ''}`}
                >
                  <div
                    className="contact__faq-header"
                    onClick={() => toggleFaq(idx)}
                  >
                    <span>{localize(faq, 'q')}</span>
                    <i className="ri-arrow-down-s-line"></i>
                  </div>
                  {activeFaq === idx && (
                    <div className="contact__faq-body">
                      {localize(faq, 'a')}
                    </div>
                  )}
                </div>
              ))}
            </Col>
          </Row>
        </Container>
      </section>
    </Helmet>
  );
};

export default Contact;
