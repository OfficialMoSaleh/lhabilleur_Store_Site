import React from "react";
import { Link } from "react-router-dom";
import Helmet from "../components/Helmet/Helmet";
import products from "../assets/data/products";
import "../styles/home.css";
import { Container, Row, Col } from "react-bootstrap";
import heroImg from "../assets/images/hero-img.png";
import Services from "../services/Services";
import ProductsList from "../components/Ui/ProductsList";
import { useState, useEffect } from "react";
import counterImg from "../assets/images/counter-timer-img.png";
import Clock from "../components/Ui/Clock";

function Home() {
  const [trindingProducts, setTrindingProducts] = useState([]);
  const [bestSalesProducts, setBestSalesProducts] = useState([]);
  const [mobileProducts, setMobileProducts] = useState([]);
  const [wirelessProducts, setWirelessProducts] = useState([]);
  const [popularProducts, setPopularProducts] = useState([]);

  const year = new Date().getFullYear();

  useEffect(() => {
    const filteredTrendingProducts = products.filter(
      (item) => item.category === "chair"
    );

    const filteredBestSalesProducts = products.filter(
      (item) => item.category === "sofa"
    );

    const filteredMobileProducts = products.filter(
      (item) => item.category === "mobile"
    );

    const filteredWirelessProducts = products.filter(
      (item) => item.category === "wireless"
    );

    const filteredPopularProducts = products.filter(
      (item) => item.category === "watch"
    );

    setTrindingProducts(filteredTrendingProducts);
    setBestSalesProducts(filteredBestSalesProducts);
    setMobileProducts(filteredMobileProducts);
    setWirelessProducts(filteredWirelessProducts);
    setPopularProducts(filteredPopularProducts);
  }, []);

  return (
    <Helmet title={"Home | L'HABILLEUR"}>
      <section className="hero__section">
        <Container>
          <Row className="align-items-center g-4">
            <Col lg="6" md="6">
              <div className="hero__content">
                <p className="hero__subtitle">Curated Collection &bull; {year}</p>
                <h2>Make Your Interior Minimalistic & Timeless</h2>
                <p className="hero__desc">
                  Discover refined furniture and architectural lifestyle pieces handcrafted with passionate craftsmanship, premium materials, and understated modern elegance.
                </p>

                <Link to="/shop" className="buy__btn">
                  <span>Explore Collection</span>
                  <i className="ri-arrow-right-line"></i>
                </Link>
              </div>
            </Col>

            <Col lg="6" md="6">
              <div className="hero__img">
                <img src={heroImg} alt="L'Habilleur Showcase" />
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <Services />

      <section className="trending__products">
        <Container>
          <Row>
            <Col lg="12" className="text-center">
              <h2 className="section__title">Trending Collection</h2>
            </Col>
            <ProductsList data={trindingProducts} />
          </Row>
        </Container>
      </section>

      <section className="best__sales">
        <Container>
          <Row>
            <Col lg="12" className="text-center">
              <h2 className="section__title">Best Sellers</h2>
            </Col>
            <ProductsList data={bestSalesProducts} />
            <ProductsList data={mobileProducts} />
          </Row>
        </Container>
      </section>

      <section className="py-2">
        <Container>
          <div className="timer__count">
            <Row className="align-items-center">
              <Col lg="6" md="12" className="count__down-col">
                <div className="clock__top-content">
                  <h4>Limited Season Offer</h4>
                  <h3>Handcrafted Atelier Armchair</h3>
                </div>
                <Clock />

                <Link to="/shop" className="store__btn">
                  <span>Shop This Offer</span>
                  <i className="ri-arrow-right-line"></i>
                </Link>
              </Col>
              <Col lg="6" md="12" className="text-end counter__img">
                <img src={counterImg} alt="Offer product" />
              </Col>
            </Row>
          </div>
        </Container>
      </section>

      <section className="new__arrivals">
        <Container>
          <Row>
            <Col lg="12" className="text-center">
              <h2 className="section__title">New Arrivals</h2>
            </Col>
            <ProductsList data={wirelessProducts} />
          </Row>
        </Container>
      </section>

      <section className="popular__category">
        <Container>
          <Row>
            <Col lg="12" className="text-center">
              <h2 className="section__title">Popular in Atelier</h2>
            </Col>
            <ProductsList data={popularProducts} />
          </Row>
        </Container>
      </section>
    </Helmet>
  );
}

export default Home;
