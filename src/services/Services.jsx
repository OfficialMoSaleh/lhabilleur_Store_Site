import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { motion } from 'framer-motion';
import './services.css';
import serviceData from '../assets/data/serviceData';
import useLanguage from '../custom-hooks/useLanguage';

const Services = () => {
  const { tr } = useLanguage();
  return <section className='services'>
    <Container>
      <Row>

        {serviceData.map((item, index) => {
          return (
          <Col lg='3' md='4' key={index}>
            <motion.div whileHover={{ scale: 1.1 }}
              className="service__item"
              style={{ background: `${item.bg}` }}>
            <span><i className={item.icon}></i></span>
          <div>
            <h3>{tr(item.title, item.titleAr)}</h3>
            <p>{tr(item.subtitle, item.subtitleAr)}</p>
          </div>
          </motion.div>
          </Col>
          );
        })}

      </Row>
    </Container>
  </section>
}

export default Services