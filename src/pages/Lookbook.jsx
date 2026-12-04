import React, { useState } from 'react';
import Helmet from '../components/Helmet/Helmet';
import CommonSection from '../components/Ui/CommonSection';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import '../styles/lookbook.css';
import products from '../assets/data/products';

// High-resolution architectural photography
import tableCoffeeImg from '../assets/images/table-coffee-01.jpg';
import tableDiningImg from '../assets/images/table-dining-01.jpg';
import lightingFloorImg from '../assets/images/lighting-floor-01.jpg';
import bedroomImg from '../assets/images/bedroom.jpg';
import useLanguage from '../custom-hooks/useLanguage';

const scenes = [
  {
    id: 'haussmann-salon',
    category: 'living',
    tag: 'Parisian Grand Living',
    tagAr: 'الفخامة الباريسية',
    title: 'The Haussmann Grand Salon',
    titleAr: 'صالون هوسمان الكبير',
    subtitleAr: 'تناسب معماري، وضوء صباحي طبيعي، ومقاعد بوكليه ناعمة في حوار هادئ مع رخام كرارا المصقول.',
    subtitle: 'Architectural proportions, natural morning light, and tactile bouclé seating in quiet dialogue with honed Carrara marble.',
    heroImg: tableCoffeeImg,
    swatches: ['#E6DFD5', '#C59B27', '#2C2B29', '#8C8275'],
    pieceIds: ['01', '07', '11'], // Westview Sofa, Sakarias Armchair, Aura Marble Coffee Table
  },
  {
    id: 'nordic-dining',
    category: 'dining',
    tag: 'Nordic Gathering Space',
    tagAr: 'مساحة لمّة على الطراز الإسكندنافي',
    title: 'The Nordic Dining Pavilion',
    titleAr: 'جناح الطعام الإسكندنافي',
    subtitleAr: 'خشب البلوط الأبيض الصلب من مصادر مستدامة، وكرات زجاجية مصنفرة معلّقة، وخزف بألوان ترابية لطقوس عائلية تدوم.',
    subtitle: 'Solid sustainable white oak, floating frosted glass spheres, and tactile earth-toned stoneware for enduring family rituals.',
    heroImg: tableDiningImg,
    swatches: ['#E2D4C0', '#92400E', '#44403C', '#F59E0B'],
    pieceIds: ['12', '17', '18'], // København Dining Table, Solstice Chandelier, Kanso Ceramic Vases
  },
  {
    id: 'brutalist-loft',
    category: 'living',
    tag: 'Contemporary Minimalist',
    tagAr: 'بساطة معاصرة',
    title: 'The Brutalist Atelier Lounge',
    titleAr: 'صالة الأتيليه البروتالية',
    subtitleAr: 'أسطح جصية متجانسة تلطّفها إضاءة نحاسية مقوّسة، وجلسات عميقة مريحة، وحجر ترافرتين منحوت.',
    subtitle: 'Monolithic planes of limewash plaster softened by arched brass illumination, deep memory foam lounging, and chiseled travertine.',
    heroImg: lightingFloorImg,
    swatches: ['#D6D3D1', '#78716C', '#1E293B', '#D97706'],
    pieceIds: ['02', '15', '13'], // Bigelow Couch, Vesper Floor Lamp, Søren Console Table
  },
  {
    id: 'coastal-sanctuary',
    category: 'suites',
    tag: 'Warm Coastal Sanctuary',
    tagAr: 'ملاذ ساحلي دافئ',
    title: 'The Sunlit Coastal Suite',
    titleAr: 'الجناح الساحلي المشمس',
    subtitleAr: 'كتان طبيعي مغسول، وبوكليه ناعم كالسحاب، ومرايا نحاسية بخطوط عضوية، وإضاءة خزفية لملاذ هادئ بلا عجلة.',
    subtitle: 'Organic washed linens, cloud-soft bouclé, organic brass mirrors, and tactile ceramic lighting for an unhurried, peaceful retreat.',
    heroImg: bedroomImg,
    swatches: ['#FAF5EF', '#E7D7C1', '#B7997A', '#3E342B'],
    pieceIds: ['04', '16', '19'], // Fluffy Sheep Daybed, Lumina Ceramic Table Lamp, Arcadia Brass Mirror
  },
];

const Lookbook = () => {
  const { lang, tr, localize } = useLanguage();
  const isAr = lang === 'ar';
  const [filter, setFilter] = useState('all');

  const filteredScenes = filter === 'all' 
    ? scenes 
    : scenes.filter((s) => s.category === filter);

  return (
    <Helmet title={tr('Atelier Lookbook & Curated Spaces', 'معرض الأتيليه والمساحات المختارة')}>
      <CommonSection title={isAr ? "معرض الأتيليه" : "Atelier Lookbook"} />

      {/* Hero Intro */}
      <section className="lookbook__hero">
        <Container>
          <span className="about__section-badge">{isAr ? 'جماليات المساحات المنتقاة' : 'Curated Spatial Aesthetics'}</span>
          <h2 className="fw-bold mb-3" style={{ color: 'var(--primary-color)', fontSize: '2.4rem' }}>
            {isAr ? 'إلهام الحياة المعمارية' : 'Inspiring Architectural Living'}
          </h2>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: '650px' }}>
            {isAr
              ? 'ادخل إلى مساحاتنا المصممة بعناية؛ كل مساحة هي استكشاف للتناسب الهادئ والخامات النبيلة والحياة المتناغمة.'
              : 'Step inside our signature curated interiors. Each space is an exploration of quiet proportions, noble materials, and harmonious living.'}
          </p>

          {/* Category Filter Tabs */}
          <div className="lookbook__filter-tabs">
            <button
              type="button"
              className={`lookbook__tab-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              {isAr ? 'كل المساحات' : 'All Curated Spaces'}
            </button>
            <button
              type="button"
              className={`lookbook__tab-btn ${filter === 'living' ? 'active' : ''}`}
              onClick={() => setFilter('living')}
            >
              {tr('Salons & Living Lounges', 'الصالونات وغرف المعيشة')}
            </button>
            <button
              type="button"
              className={`lookbook__tab-btn ${filter === 'dining' ? 'active' : ''}`}
              onClick={() => setFilter('dining')}
            >
              {tr('Dining Pavilions', 'غرف الطعام')}
            </button>
            <button
              type="button"
              className={`lookbook__tab-btn ${filter === 'suites' ? 'active' : ''}`}
              onClick={() => setFilter('suites')}
            >
              {tr('Private Suites', 'الأجنحة الخاصة')}
            </button>
          </div>
        </Container>
      </section>

      {/* Editorial Scenes Showcase */}
      <section className="py-5 bg-light">
        <Container>
          {filteredScenes.map((scene) => {
            // Find products featured in this scene
            const sceneProducts = scene.pieceIds
              .map((id) => products.find((p) => p.id === id))
              .filter(Boolean);

            return (
              <div key={scene.id} className="lookbook__scene-wrapper">
                {/* Visual Scene Header */}
                <div className="lookbook__scene-img-box">
                  <img src={scene.heroImg} alt={tr(scene.title, scene.titleAr)} />
                  <div className="lookbook__scene-overlay">
                    <div className="lookbook__scene-meta">
                      <span className="lookbook__scene-tag">{tr(scene.tag, scene.tagAr)}</span>
                      <h3 className="lookbook__scene-title">{tr(scene.title, scene.titleAr)}</h3>
                      <p className="lookbook__scene-subtitle mb-2">{tr(scene.subtitle, scene.subtitleAr)}</p>
                      
                      <div className="lookbook__palette-row">
                        <span className="lookbook__palette-label">{tr('Curated Tones:', 'الألوان المختارة:')}</span>
                        {scene.swatches.map((color, idx) => (
                          <span
                            key={idx}
                            className="lookbook__swatch"
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Shop The Look Piece Strip */}
                <div className="lookbook__pieces-bar">
                  <div className="lookbook__pieces-header">
                    <i className="ri-compass-3-line"></i>
                    <span>{tr('Shop The Curated Pieces In This Space', 'تسوّق القطع المختارة في هذه المساحة')}</span>
                  </div>

                  <Row className="g-3">
                    {sceneProducts.map((piece) => (
                      <Col key={piece.id} lg="4" md="6">
                        <Link to={`/shop/${piece.id}`} className="lookbook__piece-card">
                          <img
                            src={piece.imgUrl}
                            alt={localize(piece, 'productName')}
                            className="lookbook__piece-img"
                          />
                          <div className="lookbook__piece-info">
                            <h6 className="lookbook__piece-name">{localize(piece, 'productName')}</h6>
                            <span className="lookbook__piece-price">${piece.price}</span>
                          </div>
                          <div className="lookbook__piece-arrow">
                            <i className={isAr ? 'ri-arrow-left-line' : 'ri-arrow-right-line'}></i>
                          </div>
                        </Link>
                      </Col>
                    ))}
                  </Row>
                </div>
              </div>
            );
          })}
        </Container>
      </section>

      {/* Consultation Banner */}
      <section className="py-5 bg-white border-top text-center">
        <Container className="py-3">
          <h3 className="fw-bold mb-3" style={{ color: 'var(--primary-color)' }}>
            {tr('Need Bespoke Spatial Planning for Your Home?', 'هل تحتاج إلى تخطيط خاص لمساحات منزلك؟')}
          </h3>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: '600px' }}>
            {tr(
              'Our interior architecture team offers complimentary 3D spatial curation and custom tailoring for your exact room dimensions.',
              'يقدّم فريق العمارة الداخلية لدينا تنسيقاً مجانياً ثلاثي الأبعاد وتفصيلاً خاصاً يناسب أبعاد غرفتك بدقة.'
            )}
          </p>
          <Link to="/services" className="buy__btn">
            {tr('Explore Bespoke Interior Services', 'اكتشف خدمات التصميم الداخلي الخاصة')} {isAr ? '←' : '→'}
          </Link>
        </Container>
      </section>
    </Helmet>
  );
};

export default Lookbook;
