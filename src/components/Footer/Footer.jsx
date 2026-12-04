import React from 'react';
import './footer.css';
import { Container, Row, Col, ListGroup, ListGroupItem } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import logo from '../../assets/images/eco-logo.png';
import useLanguage from '../../custom-hooks/useLanguage';

const Footer = () => {
  const year = new Date().getFullYear();
  const { t, tr } = useLanguage();

  return (
    <footer className="footer">
      <Container>
        <Row className="gy-4">
          <Col lg="4" md="6">
            <div className="footer__brand">
              <div className="logo d-flex align-items-center gap-2 mb-3">
                <img src={logo} alt={tr("L'Habilleur Logo", "شعار لابييه")} width="26" height="26" style={{ width: '1.6rem', height: '1.6rem' }} />
                <span className="text-white fs-4 fw-bold m-0">L'HABILLEUR</span>
              </div>
              <p className="footer__text">
                {t('ftr_desc')}
              </p>
              <div className="footer__trust-badge">
                <i className="ri-shield-check-line"></i>
                <span>{t('ftr_trust')}</span>
              </div>
            </div>
          </Col>

          <Col lg="3" md="3" sm="6">
            <div className="footer__quick-links">
              <h4 className="quick__links-title">{t('ftr_house')}</h4>
              <ListGroup className="list">
                <ListGroupItem className="ps-0 border-0">
                  <Link to="/about">{t('ftr_house_about')}</Link>
                </ListGroupItem>
                <ListGroupItem className="ps-0 border-0">
                  <Link to="/lookbook">{t('ftr_house_lookbook')}</Link>
                </ListGroupItem>
                <ListGroupItem className="ps-0 border-0">
                  <Link to="/services">{t('ftr_house_services')}</Link>
                </ListGroupItem>
                <ListGroupItem className="ps-0 border-0">
                  <Link to="/contact">{t('ftr_house_showrooms')}</Link>
                </ListGroupItem>
              </ListGroup>
            </div>
          </Col>

          <Col lg="2" md="3" sm="6">
            <div className="footer__quick-links">
              <h4 className="quick__links-title">{t('ftr_collections')}</h4>
              <ListGroup className="list">
                <ListGroupItem className="ps-0 border-0">
                  <Link to="/shop?category=chair">{t('ftr_col_chairs')}</Link>
                </ListGroupItem>
                <ListGroupItem className="ps-0 border-0">
                  <Link to="/shop?category=sofa">{t('ftr_col_sofas')}</Link>
                </ListGroupItem>
                <ListGroupItem className="ps-0 border-0">
                  <Link to="/shop?category=table">{t('ftr_col_tables')}</Link>
                </ListGroupItem>
                <ListGroupItem className="ps-0 border-0">
                  <Link to="/shop?category=lighting">{t('ftr_col_lighting')}</Link>
                </ListGroupItem>
              </ListGroup>
            </div>
          </Col>

          <Col lg="3" md="6">
            <div className="footer__quick-links">
              <h4 className="quick__links-title">{t('ftr_concierge')}</h4>
              <ListGroup className="footer__contact">
                <ListGroupItem className="ps-0 border-0 d-flex align-items-center gap-2">
                  <span><i className="ri-map-pin-2-line"></i></span>
                  <p className="m-0">{t('ftr_location')}</p>
                </ListGroupItem>

                <ListGroupItem className="ps-0 border-0 d-flex align-items-center gap-2">
                  <span><i className="ri-phone-line"></i></span>
                  <p className="m-0" dir="ltr">+20 (2) 2123-4567</p>
                </ListGroupItem>

                <ListGroupItem className="ps-0 border-0 d-flex align-items-center gap-2">
                  <span><i className="ri-mail-line"></i></span>
                  <p className="m-0">concierge@lhabilleur.com</p>
                </ListGroupItem>
              </ListGroup>
            </div>
          </Col>
        </Row>

        <div className="footer__bottom">
          <p className="footer__copyright m-0">
            &copy; {year} {t('ftr_rights')}
          </p>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;