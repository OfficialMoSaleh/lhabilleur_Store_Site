import React, { useState } from 'react';
import Helmet from '../components/Helmet/Helmet';
import CommonSection from '../components/Ui/CommonSection';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import '../styles/lookbook.css';
import products from '../assets/data/products';

import bedroomImg from '../assets/images/bedroom.jpg';
import homeImg from '../assets/images/home.jpg';
import tableImg from '../assets/images/table.jpg';
import bannerImg from '../assets/images/banner-1.jpg';

const scenes = [
  {
    id: 'haussmann',
    category: 'living',
    tag: 'Parisian Heritage',
    title: 'The Haussmann Grand Salon',
    subtitle: 'High ceilings, classic French mouldings, and tactile bouclé upholstery in harmonious dialogue.',
    heroImg: bedroomImg,
    swatches: ['#E6DFD5', '#B8A99A', '#2C2B29', '#C59B27'],
    pieceIds: ['01', '07', '04'],
  },
  {
    id: 'architectural-loft',
    category: 'living',
    tag: 'Contemporary Minimalist',
    title: 'The Brutalist Atelier Loft',
    subtitle: 'Monolithic planes of raw concrete softened by rich velvet, smoked oak, and sculpted bronze accents.',
    heroImg: homeImg,
    swatches: ['#D6D3D1', '#78716C', '#1E293B', '#C59B27'],
    pieceIds: ['02', '08', '05'],
  },
  {
    id: 'horology-study',
    category: 'study',
    tag: 'Executive Sanctuary',
    title: 'The Horological Study & Library',
    subtitle: 'Deep oiled walnut joinery paired with hand-stitched leather and precision timekeeping instruments.',
    heroImg: tableImg,
    swatches: ['#451A03', '#78350F', '#172554', '#D97706'],
    pieceIds: ['09', '19', '20'],
  },
  {
    id: 'mediterranean-villa',
    category: 'suites',
    tag: 'Warm Mediterranean',
    title: 'The Sunlit Coastal Residence',
    subtitle: 'Organic linens, raw travertine tables, and flowing breezes for an unhurried, grounded ambiance.',
    heroImg: bannerImg,
    swatches: ['#FEF3C7', '#FDE68A', '#92400E', '#065F46'],
    pieceIds: ['03', '06', '23'],
  },
];

const Lookbook = () => {
  const [filter, setFilter] = useState('all');

  const filteredScenes = filter === 'all' 
    ? scenes 
    : scenes.filter((s) => s.category === filter);

  return (
    <Helmet title="Atelier Lookbook & Curated Spaces | L'HABILLEUR">
      <CommonSection title="Atelier Lookbook" />

      {/* Hero Intro */}
      <section className="lookbook__hero">
        <Container>
          <span className="about__section-badge">Curated Spatial Aesthetics</span>
          <h2 className="fw-bold mb-3" style={{ color: 'var(--primary-color)', fontSize: '2.4rem' }}>
            Inspiring Architectural Living
          </h2>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: '650px' }}>
            Step inside our signature curated interiors. Each space is an exploration of quiet proportions, noble materials, and curated harmony.
          </p>

          {/* Category Filter Tabs */}
          <div className="lookbook__filter-tabs">
            <button
              type="button"
              className={`lookbook__tab-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All Living Curations
            </button>
            <button
              type="button"
              className={`lookbook__tab-btn ${filter === 'living' ? 'active' : ''}`}
              onClick={() => setFilter('living')}
            >
              Living & Lounges
            </button>
            <button
              type="button"
              className={`lookbook__tab-btn ${filter === 'study' ? 'active' : ''}`}
              onClick={() => setFilter('study')}
            >
              Executive Study
            </button>
            <button
              type="button"
              className={`lookbook__tab-btn ${filter === 'suites' ? 'active' : ''}`}
              onClick={() => setFilter('suites')}
            >
              Private Suites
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
                  <img src={scene.heroImg} alt={scene.title} />
                  <div className="lookbook__scene-overlay">
                    <div className="lookbook__scene-meta">
                      <span className="lookbook__scene-tag">{scene.tag}</span>
                      <h3 className="lookbook__scene-title">{scene.title}</h3>
                      <p className="lookbook__scene-subtitle mb-2">{scene.subtitle}</p>
                      
                      <div className="lookbook__palette-row">
                        <span className="lookbook__palette-label">Curated Tones:</span>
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
                    <span>Shop The Curated Pieces In This Space</span>
                  </div>

                  <Row className="g-3">
                    {sceneProducts.map((piece) => (
                      <Col key={piece.id} lg="4" md="6">
                        <Link to={`/shop/${piece.id}`} className="lookbook__piece-card">
                          <img
                            src={piece.imgUrl}
                            alt={piece.productName}
                            className="lookbook__piece-img"
                          />
                          <div className="lookbook__piece-info">
                            <h6 className="lookbook__piece-name">{piece.productName}</h6>
                            <span className="lookbook__piece-price">${piece.price}</span>
                          </div>
                          <div className="lookbook__piece-arrow">
                            <i className="ri-arrow-right-line"></i>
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
            Need Bespoke Spatial Planning for Your Home?
          </h3>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: '600px' }}>
            Our interior architecture team offers complimentary 3D spatial curation and custom tailoring for your exact room dimensions.
          </p>
          <Link to="/services" className="buy__btn">
            Explore Bespoke Interior Services &rarr;
          </Link>
        </Container>
      </section>
    </Helmet>
  );
};

export default Lookbook;
