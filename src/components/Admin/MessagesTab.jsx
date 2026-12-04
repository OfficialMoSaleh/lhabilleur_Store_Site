import React from 'react';
import useLanguage from '../../custom-hooks/useLanguage';

const MessagesTab = ({
  messages,
  visibleMessages,
  messageFilter,
  setMessageFilter,
  expandedMessageId,
  handleOpenMessage,
  handleMessageStatus,
  handleDeleteMessage,
  formatDate,
}) => {
  const { t, tr } = useLanguage();
  const statusText = (s) =>
    ({ new: t('msg_new'), read: t('msg_read'), replied: t('msg_replied') }[s || 'new'] || s);

  return (
    <div className="admin__chart-panel">
      <div className="admin__chart-header">
        <div>
          <h3 className="admin__chart-title">
            <i className="ri-mail-line" style={{ color: 'var(--admin-gold)' }}></i>
            {t('msg_title')}
          </h3>
          <div className="admin__chart-subtitle">{t('msg_sub')}</div>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          {[
            { id: 'all', label: t('msg_all') },
            { id: 'new', label: t('msg_new') },
            { id: 'read', label: t('msg_read') },
            { id: 'replied', label: t('msg_replied') },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              className={`btn btn-sm ${
                messageFilter === f.id ? 'btn-warning' : 'btn-outline-secondary'
              }`}
              onClick={() => setMessageFilter(f.id)}
            >
              {f.label}
              {f.id !== 'all' && ` (${messages.filter((m) => m.status === f.id).length})`}
            </button>
          ))}
        </div>
      </div>

      {visibleMessages.length === 0 ? (
        <div className="text-center py-4 text-muted">{t('msg_none')}</div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {visibleMessages.map((msg) => {
            const open = expandedMessageId === msg.id;
            const isNew = msg.status === 'new';
            const subject =
              msg.type === 'consultation'
                ? tr(
                    `VIP consultation: ${msg.spaceType || 'space'}`,
                    `استشارة خاصة: ${msg.spaceType || 'مساحة'}`
                  )
                : msg.subject || tr('Contact message', 'رسالة تواصل');
            return (
              <div
                key={msg.id}
                style={{
                  border: `1px solid ${isNew ? 'var(--admin-gold)' : 'var(--admin-border)'}`,
                  borderRadius: 12,
                  background: isNew ? 'rgba(197, 155, 39, 0.05)' : 'var(--admin-surface-soft)',
                }}
              >
                <button
                  type="button"
                  onClick={() => handleOpenMessage(msg)}
                  style={{
                    all: 'unset',
                    cursor: 'pointer',
                    display: 'block',
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '12px 16px',
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                    <div>
                      <strong className="text-white">{msg.name}</strong>
                      <span className="text-muted small ms-2">{msg.email}</span>
                      <div className="small" style={{ color: 'var(--admin-ink-secondary)' }}>
                        {subject}
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="badge"
                        style={{
                          background: 'var(--admin-surface)',
                          border: '1px solid var(--admin-border)',
                          color: 'var(--admin-ink-secondary)',
                        }}
                      >
                        {msg.type === 'consultation' ? tr('Consultation', 'استشارة') : tr('Contact', 'تواصل')}
                      </span>
                      <span
                        className="badge"
                        style={{
                          background: isNew ? 'var(--admin-gold-soft)' : 'var(--admin-surface)',
                          color: isNew ? 'var(--admin-gold-dark)' : 'var(--admin-ink-muted)',
                          border: '1px solid var(--admin-border)',
                        }}
                      >
                        {statusText(msg.status)}
                      </span>
                      <span className="text-muted small">{formatDate(msg.createdAt)}</span>
                    </div>
                  </div>
                </button>

                {open && (
                  <div style={{ padding: '0 16px 14px', color: 'var(--admin-ink-secondary)' }}>
                    <div
                      style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', marginBottom: 12 }}
                    >
                      {msg.message || <em className="text-muted">{tr('No message text.', 'لا يوجد نص للرسالة.')}</em>}
                    </div>
                    {msg.type === 'consultation' && (
                      <div className="small text-muted mb-2">
                        {tr('Space', 'المساحة')}: {msg.spaceType || '-'} &middot; {tr('Mode', 'طريقة الاستشارة')}:{' '}
                        {msg.consultationMode || '-'}
                      </div>
                    )}
                    {msg.phone && <div className="small text-muted mb-2">{tr('Phone', 'الهاتف')}: {msg.phone}</div>}
                    <div className="d-flex gap-2 flex-wrap">
                      <a
                        className="btn btn-sm btn-warning"
                        href={`mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent(
                          tr('Re: ', 'رد: ') + subject
                        )}`}
                        onClick={() => msg.status !== 'replied' && handleMessageStatus(msg, 'replied')}
                      >
                        <i className="ri-reply-line me-1"></i> {t('msg_reply_email')}
                      </a>
                      {msg.status !== 'replied' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-dark"
                          onClick={() => handleMessageStatus(msg, 'replied')}
                        >
                          {t('msg_mark_replied')}
                        </button>
                      )}
                      {msg.status !== 'new' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => handleMessageStatus(msg, 'new')}
                        >
                          {t('msg_mark_unread')}
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger ms-auto"
                        onClick={() => handleDeleteMessage(msg)}
                      >
                        <i className="ri-delete-bin-line me-1"></i> {t('msg_delete')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MessagesTab;
