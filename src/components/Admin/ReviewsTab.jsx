import React, { useState, useMemo } from 'react';
import { Row, Col } from 'react-bootstrap';
import useLanguage from '../../custom-hooks/useLanguage';

const ReviewsTab = ({
  reviews,
  products,
  handleDeleteReview,
  formatDate,
}) => {
  const { t, tr, localize } = useLanguage();
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all'); // 'all' | '5' | '4' | 'low'

  const productMap = useMemo(() => {
    const map = new Map();
    products.forEach((p) => map.set(String(p.id), localize(p, 'productName')));
    return map;
  }, [products, localize]);

  const totalCount = reviews.length;
  const avgRating =
    totalCount > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / totalCount).toFixed(1)
      : '0.0';
  const fiveStarCount = reviews.filter((r) => Number(r.rating) === 5).length;
  const lowRatingCount = reviews.filter((r) => Number(r.rating) <= 3).length;

  const visibleReviews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      const rating = Number(r.rating || 0);
      const matchesRating =
        ratingFilter === 'all' ||
        (ratingFilter === '5' && rating === 5) ||
        (ratingFilter === '4' && rating === 4) ||
        (ratingFilter === 'low' && rating <= 3);

      const prodName = (productMap.get(String(r.productId)) || '').toLowerCase();
      const matchesSearch =
        !q ||
        (r.userName || '').toLowerCase().includes(q) ||
        (r.text || '').toLowerCase().includes(q) ||
        prodName.includes(q) ||
        String(r.productId || '').toLowerCase().includes(q);

      return matchesRating && matchesSearch;
    });
  }, [reviews, search, ratingFilter, productMap]);

  return (
    <div>
      {/* KPI Strip */}
      <Row className="g-3 mb-4">
        <Col md="3" sm="6">
          <div className="admin__kpi-card">
            <div className="admin__kpi-icon blue">
              <i className="ri-chat-quote-line"></i>
            </div>
            <div className="admin__kpi-info">
              <span className="admin__kpi-label">{t('rev_total')}</span>
              <h3 className="admin__kpi-value">{totalCount}</h3>
            </div>
          </div>
        </Col>
        <Col md="3" sm="6">
          <div className="admin__kpi-card">
            <div className="admin__kpi-icon gold">
              <i className="ri-star-fill"></i>
            </div>
            <div className="admin__kpi-info">
              <span className="admin__kpi-label">{t('rev_avg')}</span>
              <h3 className="admin__kpi-value">{avgRating} / 5</h3>
            </div>
          </div>
        </Col>
        <Col md="3" sm="6">
          <div className="admin__kpi-card">
            <div className="admin__kpi-icon green">
              <i className="ri-thumb-up-line"></i>
            </div>
            <div className="admin__kpi-info">
              <span className="admin__kpi-label">{t('rev_five_star')}</span>
              <h3 className="admin__kpi-value">{fiveStarCount}</h3>
            </div>
          </div>
        </Col>
        <Col md="3" sm="6">
          <div className="admin__kpi-card">
            <div className="admin__kpi-icon amber">
              <i className="ri-flag-line"></i>
            </div>
            <div className="admin__kpi-info">
              <span className="admin__kpi-label">{t('rev_low')}</span>
              <h3 className="admin__kpi-value">{lowRatingCount}</h3>
            </div>
          </div>
        </Col>
      </Row>

      <div className="admin__chart-panel">
        <div className="admin__toolbar">
          <div className="admin__search-box">
            <i className="ri-search-line"></i>
            <input
              type="text"
              className="admin__search-input"
              placeholder={t('rev_search_ph')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="admin__filter-group">
            {[
              { id: 'all', label: t('rev_all_ratings') },
              { id: '5', label: '5 ★' },
              { id: '4', label: '4 ★' },
              { id: 'low', label: '≤ 3 ★' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`admin__filter-pill ${ratingFilter === item.id ? 'active' : ''}`}
                onClick={() => setRatingFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {visibleReviews.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="ri-chat-off-line fs-2 d-block mb-2"></i>
            {t('rev_none')}
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {visibleReviews.map((rev) => {
              const rating = Math.max(1, Math.min(5, Number(rev.rating || 5)));
              const productName =
                productMap.get(String(rev.productId)) || tr(`Product #${rev.productId}`, `منتج #${rev.productId}`);

              return (
                <div
                  key={rev.id}
                  className="p-3 rounded"
                  style={{
                    background: 'var(--admin-surface-soft)',
                    border: '1px solid var(--admin-border)',
                  }}
                >
                  <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                    <div className="d-flex align-items-center gap-2">
                      <div className="admin__client-avatar">
                        {(rev.userName || 'V').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <strong style={{ color: 'var(--admin-navy)' }}>
                          {rev.userName || t('hdr_verified')}
                        </strong>
                        <div className="small text-muted">
                          {tr('On', 'على')}: <strong style={{ color: 'var(--admin-gold-dark)' }}>{productName}</strong>{' '}
                          &bull; {formatDate(rev.createdAt)}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="badge"
                        style={{
                          background: 'var(--admin-gold-soft)',
                          color: 'var(--admin-gold-dark)',
                          border: '1px solid rgba(197, 155, 39, 0.35)',
                          padding: '5px 10px',
                        }}
                      >
                        {'★'.repeat(rating)}
                        {'☆'.repeat(5 - rating)} ({rating})
                      </span>

                      <button
                        type="button"
                        className="admin__btn-delete-order"
                        onClick={() => handleDeleteReview(rev)}
                        title={tr('Delete review', 'حذف التقييم')}
                      >
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>

                  <p className="mb-0 small" style={{ color: 'var(--admin-ink-secondary)' }}>
                    {rev.text}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewsTab;
