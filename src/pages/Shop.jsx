import React, {useState, useEffect} from "react";
import {useSearchParams} from "react-router-dom";
import CommonSection from "../components/Ui/CommonSection";
import Helmet from "../components/Helmet/Helmet";
import {Container, Row, Col} from "react-bootstrap";
import "../styles/shop.css";
import products from "../assets/data/products";
import ProductsList from "../components/Ui/ProductsList";

function Shop() {
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get("category");

  const [productsData, setProductsData] = useState(products);
  const [filterCategory, setFilterCategory] = useState(categoryParam || "");
  const [sortOrder, setSortOrder] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (categoryParam) {
      setFilterCategory(categoryParam);
      let filtered = products.filter((item) => item.category === categoryParam);
      setProductsData(filtered);
    } else {
      setFilterCategory("");
      setProductsData(products);
    }
  }, [categoryParam]);

  // Handle category filter
  const handleFilter = (e) => {
    const filterValue = e.target.value;
    setFilterCategory(filterValue);

    let filteredProducts = products;
    if (filterValue !== "") {
      filteredProducts = products.filter(
        (item) => item.category === filterValue
      );
    }

    // Apply search term if present
    if (searchTerm) {
      filteredProducts = filteredProducts.filter((item) =>
        item.productName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setProductsData(filteredProducts);
  };

  // Handle price sorting and reset filter
  const handleSort = (e) => {
    const sortValue = e.target.value;
    setSortOrder(sortValue);

    let sortedProducts = [...products];

    // If "Sort By" is selected, reset category filter
    if (sortValue === "") {
      setFilterCategory("");
    } else {
      // Apply category filter if active
      if (filterCategory !== "") {
        sortedProducts = sortedProducts.filter(
          (item) => item.category === filterCategory
        );
      }

      // Apply sorting
      if (sortValue === "low-to-high") {
        sortedProducts.sort((a, b) => a.price - b.price);
      } else if (sortValue === "high-to-low") {
        sortedProducts.sort((a, b) => b.price - a.price);
      }
    }

    // Apply search term if present
    if (searchTerm) {
      sortedProducts = sortedProducts.filter((item) =>
        item.productName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setProductsData(sortedProducts);
  };

  // Handle search
  const handleSearch = (e) => {
    const searchValue = e.target.value;
    setSearchTerm(searchValue);

    let searchedProducts = products;

    // Apply category filter if active
    if (filterCategory !== "") {
      searchedProducts = searchedProducts.filter(
        (item) => item.category === filterCategory
      );
    }

    // Apply search term
    if (searchValue) {
      searchedProducts = searchedProducts.filter((item) =>
        item.productName.toLowerCase().includes(searchValue.toLowerCase())
      );
    }

    // Apply sorting if active
    if (sortOrder === "low-to-high") {
      searchedProducts.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "high-to-low") {
      searchedProducts.sort((a, b) => b.price - a.price);
    }

    setProductsData(searchedProducts);
  };

  return (
    <Helmet title="Shop | L'HABILLEUR">
      <CommonSection title="Atelier Collection" />

      <section className="py-4">
        <Container>
          <Row className="shop__controls-row g-3">
            <Col lg="3" md="6" sm="6">
              <div className="filter__widget">
                <select onChange={handleFilter} value={filterCategory} aria-label="Filter by category">
                  <option value="">All Categories</option>
                  <option value="sofa">Sofas & Sectionals</option>
                  <option value="chair">Chairs & Armchairs</option>
                  <option value="table">Dining & Coffee Tables</option>
                  <option value="lighting">Lighting & Lamps</option>
                  <option value="decor">Home Accents & Decor</option>
                </select>
              </div>
            </Col>

            <Col lg="3" md="6" sm="6">
              <div className="filter__widget">
                <select onChange={handleSort} value={sortOrder} aria-label="Sort products">
                  <option value="">Sort By: Featured</option>
                  <option value="low-to-high">Price: Low to High</option>
                  <option value="high-to-low">Price: High to Low</option>
                </select>
              </div>
            </Col>

            <Col lg="6" md="12">
              <div className="search__box">
                <input
                  type="text"
                  placeholder="Search luxury pieces, furniture, accessories..."
                  onChange={handleSearch}
                  value={searchTerm}
                  aria-label="Search catalog"
                />
                <span>
                  <i className="ri-search-line" />
                </span>
              </div>
            </Col>
          </Row>

          <div className="shop__results-meta">
            <span>
              Showing <strong>{productsData.length}</strong> piece{productsData.length === 1 ? '' : 's'}
              {filterCategory && <span> in <strong>{filterCategory.toUpperCase()}</strong></span>}
              {searchTerm && <span> matching "<strong>{searchTerm}</strong>"</span>}
            </span>
          </div>

          <Row>
            {productsData.length === 0 ? (
              <div className="no-products">
                <i className="ri-search-eye-line fs-2 d-block mb-2 text-muted"></i>
                No pieces found matching your criteria. Try adjusting your filters.
              </div>
            ) : (
              <ProductsList data={productsData} />
            )}
          </Row>
        </Container>
      </section>
    </Helmet>
  );
}

export default Shop;
