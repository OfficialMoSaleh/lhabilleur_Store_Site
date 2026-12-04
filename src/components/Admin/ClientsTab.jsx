import React, { useState, useMemo } from 'react';
import { Row, Col } from 'react-bootstrap';
import useLanguage from '../../custom-hooks/useLanguage';

const ClientsTab = ({
  clientProfiles,
  currentUser,
  handleToggleUserRole,
  formatDate,
}) => {
  const { t, tr } = useLanguage();
  const tierLabel = (tier) =>
    tier === 'Royal Patron'
      ? tr('Royal Patron', 'عميل ملكي')
      : tier === 'Esteemed Patron'
      ? tr('Esteemed Patron', 'عميل مميز')
      : tr(tier || 'Patron', 'عميل');
  const [clientSearch, setClientSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('all');

  const totalLtv = clientProfiles.reduce((sum, u) => sum + u.totalSpent, 0);
  const royalCount = clientProfiles.filter((u) => u.tier === 'Royal Patron').length;
  const avgLtv = clientProfiles.length > 0 ? Math.round(totalLtv / clientProfiles.length) : 0;

  const visibleClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    return clientProfiles.filter((u) => {
      const matchesTier = tierFilter === 'all' || u.tier === tierFilter;
      const matchesSearch =
        !q ||
        (u.displayName || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q);
      return matchesTier && matchesSearch;
    });
  }, [clientProfiles, clientSearch, tierFilter]);

  return (
    <div>
      {/* Client Summary Strip */}
      <Row className="g-3 mb-4">
        <Col md="3" sm="6">
          <div className="admin__kpi-card">
            <div className="admin__kpi-icon blue">
              <i className="ri-group-line"></i>
            </div>
            <div className="admin__kpi-info">
              <span className="admin__kpi-label">{t('cli_total')}</span>
              <h3 className="admin__kpi-value">{clientProfiles.length}</h3>
            </div>
          </div>
        </Col>
        <Col md="3" sm="6">
          <div className="admin__kpi-card">
            <div className="admin__kpi-icon gold">
              <i className="ri-vip-crown-line"></i>
            </div>
            <div className="admin__kpi-info">
              <span className="admin__kpi-label">{t('cli_royal')}</span>
              <h3 className="admin__kpi-value">{royalCount}</h3>
            </div>
          </div>
        </Col>
        <Col md="3" sm="6">
          <div className="admin__kpi-card">
            <div className="admin__kpi-icon green">
              <i className="ri-wallet-3-line"></i>
            </div>
            <div className="admin__kpi-info">
              <span className="admin__kpi-label">{t('cli_combined_ltv')}</span>
              <h3 className="admin__kpi-value">${totalLtv.toLocaleString()}</h3>
            </div>
          </div>
        </Col>
        <Col md="3" sm="6">
          <div className="admin__kpi-card">
            <div className="admin__kpi-icon amber">
              <i className="ri-bar-chart-line"></i>
            </div>
            <div className="admin__kpi-info">
              <span className="admin__kpi-label">{t('cli_avg_ltv')}</span>
              <h3 className="admin__kpi-value">${avgLtv.toLocaleString()}</h3>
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
              placeholder={t('cli_search_ph')}
              value={clientSearch}
              onChange={(e) => setClientSearch(e.target.value)}
            />
          </div>

          <div className="admin__filter-group">
            {['all', 'Royal Patron', 'Esteemed Patron', 'Patron'].map((tier) => (
              <button
                key={tier}
                type="button"
                className={`admin__filter-pill ${tierFilter === tier ? 'active' : ''}`}
                onClick={() => setTierFilter(tier)}
              >
                {tier === 'all' ? t('cli_all_tiers') : tierLabel(tier)}
              </button>
            ))}
          </div>
        </div>

        {visibleClients.length === 0 ? (
          <div className="text-center py-4 text-muted">
            {t('cli_none')}
          </div>
        ) : (
          <div className="admin__table-container">
            <table className="admin__table">
              <thead>
                <tr>
                  <th>{t('cli_th_profile')}</th>
                  <th>{t('cli_th_email')}</th>
                  <th>{t('cli_th_tier')}</th>
                  <th>{t('cli_th_role')}</th>
                  <th>{t('cli_th_orders')}</th>
                  <th>{t('cli_th_ltv')}</th>
                  <th>{t('cli_th_date')}</th>
                  <th>{t('cli_th_manage')}</th>
                </tr>
              </thead>
              <tbody>
                {visibleClients.map((usr) => {
                  const isUserAdmin = usr.role === 'admin';
                  const isSelf = usr.id === currentUser?.uid;

                  return (
                    <tr key={usr.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className="admin__client-avatar">
                            {(usr.displayName || usr.email || 'U').charAt(0).toUpperCase()}
                          </div>
                          <strong style={{ color: 'var(--admin-navy)' }}>
                            {usr.displayName || tr('Atelier Patron', 'عميل الأتيليه')}
                          </strong>
                        </div>
                      </td>
                      <td style={{ color: 'var(--admin-ink-secondary)' }}>{usr.email}</td>
                      <td>
                        <span
                          className="badge"
                          style={{
                            background:
                              usr.tier === 'Royal Patron'
                                ? 'var(--admin-gold-soft)'
                                : usr.tier === 'Esteemed Patron'
                                ? 'var(--admin-info-bg)'
                                : 'var(--admin-surface-soft)',
                            color:
                              usr.tier === 'Royal Patron'
                                ? 'var(--admin-gold-dark)'
                                : usr.tier === 'Esteemed Patron'
                                ? 'var(--admin-info)'
                                : 'var(--admin-ink-secondary)',
                            border:
                              usr.tier === 'Royal Patron'
                                ? '1px solid rgba(197, 155, 39, 0.4)'
                                : '1px solid var(--admin-border)',
                            padding: '5px 10px',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                          }}
                        >
                          {tierLabel(usr.tier)}
                        </span>
                      </td>
                      <td>
                        <span
                          className="badge"
                          style={{
                            background: isUserAdmin
                              ? 'var(--admin-gold-soft)'
                              : 'var(--admin-surface-soft)',
                            color: isUserAdmin
                              ? 'var(--admin-gold-dark)'
                              : 'var(--admin-ink-muted)',
                            border: isUserAdmin
                              ? '1px solid rgba(197, 155, 39, 0.45)'
                              : '1px solid var(--admin-border)',
                            padding: '5px 10px',
                          }}
                        >
                          <i
                            className={
                              isUserAdmin ? 'ri-shield-check-fill me-1' : 'ri-user-line me-1'
                            }
                          ></i>
                          {isUserAdmin ? t('cli_admin') : t('cli_customer')}
                        </span>
                      </td>
                      <td style={{ color: 'var(--admin-navy)', fontWeight: 'bold' }}>
                        {usr.ordersCount} {tr('Orders', 'طلبات')}
                      </td>
                      <td>
                        <strong style={{ color: 'var(--admin-gold-dark)', fontSize: '1rem' }}>
                          ${usr.totalSpent.toLocaleString()}
                        </strong>
                      </td>
                      <td>{formatDate(usr.createdAt)}</td>
                      <td>
                        {!isSelf && (
                          <button
                            type="button"
                            className={`btn btn-sm ${
                              isUserAdmin ? 'btn-outline-danger' : 'btn-outline-warning'
                            }`}
                            style={{
                              fontSize: '0.78rem',
                              padding: '3px 10px',
                              borderRadius: '6px',
                            }}
                            onClick={() => handleToggleUserRole(usr)}
                            title={
                              isUserAdmin
                                ? tr('Revoke admin credentials', 'سحب صلاحيات المدير')
                                : tr('Grant admin credentials', 'منح صلاحيات المدير')
                            }
                          >
                            {isUserAdmin ? t('cli_demote') : t('cli_promote')}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientsTab;
