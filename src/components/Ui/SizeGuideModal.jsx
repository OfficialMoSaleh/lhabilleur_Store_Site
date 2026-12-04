import React, { useState } from 'react';
import '../../styles/sizeGuideModal.css';
import useLanguage from '../../custom-hooks/useLanguage';

const SizeGuideModal = ({ isOpen, onClose, product }) => {
  const { tr, localize } = useLanguage();
  const [unit, setUnit] = useState('cm'); // 'cm' | 'in'

  if (!isOpen) return null;

  const category = (product?.category || 'sofa').toLowerCase();

  // Localized unit formatters
  const len = (cmVal, inVal) =>
    unit === 'cm' ? `${cmVal} ${tr('cm', 'سم')}` : `${inVal} ${tr('in', 'بوصة')}`;
  const wt = (kgVal, lbsVal) =>
    unit === 'cm' ? `${kgVal} ${tr('kg', 'كجم')}` : `${lbsVal} ${tr('lbs', 'رطل')}`;
  const na = tr('N/A', 'غير متاح');

  // Category-specific architectural dimensions
  const getDimensionData = () => {
    switch (category) {
      case 'chair':
        return {
          title: tr('Lounge & Armchair Dimensions', 'أبعاد كراسي الاسترخاء والمقاعد'),
          width: len(88, 34.6),
          depth: len(82, 32.3),
          height: len(78, 30.7),
          seatHeight: len(42, 16.5),
          armHeight: len(58, 22.8),
          weight: wt(28, 61.7),
          doorwayMin: len(75, 29.5),
        };
      case 'table':
        return {
          title: tr('Dining & Accent Table Dimensions', 'أبعاد طاولات الطعام والطاولات الجانبية'),
          width: len(220, 86.6),
          depth: len(100, 39.4),
          height: len(76, 29.9),
          seatHeight: na,
          armHeight: na,
          weight: wt(85, 187),
          doorwayMin: len(85, 33.5),
        };
      case 'lighting':
        return {
          title: tr('Architectural Lighting Dimensions', 'أبعاد الإضاءة المعمارية'),
          width: len(45, 17.7),
          depth: len(45, 17.7),
          height: len(165, '65.0'),
          seatHeight: na,
          armHeight: na,
          weight: wt(12, 26.5),
          doorwayMin: len(50, 19.7),
        };
      case 'sofa':
      default:
        return {
          title: tr('Grand Living Sofa Dimensions', 'أبعاد كنب المعيشة الكبير'),
          width: len(240, 94.5),
          depth: len(105, 41.3),
          height: len(78, 30.7),
          seatHeight: len(44, 17.3),
          armHeight: len(60, 23.6),
          weight: wt(72, 158.7),
          doorwayMin: len(82, 32.3),
        };
    }
  };

  const dim = getDimensionData();

  return (
    <div className="size-guide-modal__backdrop" onClick={onClose}>
      <div className="size-guide-modal__dialog" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="size-guide-modal__header">
          <div>
            <span className="size-guide-modal__kicker">{tr('ATELIER MEASUREMENTS SPECIFICATION', 'مواصفات مقاسات الأتيليه')}</span>
            <h3 className="size-guide-modal__title">
              <i className="ri-ruler-2-line"></i> {tr('Dimensions & Architectural Space Guide', 'دليل الأبعاد والمساحات المعمارية')}
            </h3>
            <p className="size-guide-modal__piece-name">{product ? localize(product, 'productName') : ''}</p>
          </div>
          <button type="button" className="size-guide-modal__close-btn" onClick={onClose} aria-label={tr('Close', 'إغلاق')}>
            <i className="ri-close-line"></i>
          </button>
        </div>

        {/* Modal Body */}
        <div className="size-guide-modal__body">
          {/* Unit Toggle */}
          <div className="size-guide-modal__unit-toggle">
            <span>{tr('Unit of Measurement:', 'وحدة القياس:')}</span>
            <div className="btn-group" role="group">
              <button
                type="button"
                className={`btn btn-sm ${unit === 'cm' ? 'btn-warning fw-bold' : 'btn-outline-light text-dark'}`}
                onClick={() => setUnit('cm')}
              >
                {tr('Metric (Centimeters)', 'متري (سنتيمتر)')}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${unit === 'in' ? 'btn-warning fw-bold' : 'btn-outline-light text-dark'}`}
                onClick={() => setUnit('in')}
              >
                {tr('Imperial (Inches)', 'إمبراطوري (بوصة)')}
              </button>
            </div>
          </div>

          {/* Dimension Grid */}
          <div className="size-guide-modal__grid">
            <div className="size-guide-modal__cell">
              <span className="size-guide-modal__cell-label">{tr('Overall Width', 'العرض الكلي')}</span>
              <strong className="size-guide-modal__cell-val">{dim.width}</strong>
            </div>

            <div className="size-guide-modal__cell">
              <span className="size-guide-modal__cell-label">{tr('Overall Depth', 'العمق الكلي')}</span>
              <strong className="size-guide-modal__cell-val">{dim.depth}</strong>
            </div>

            <div className="size-guide-modal__cell">
              <span className="size-guide-modal__cell-label">{tr('Overall Height', 'الارتفاع الكلي')}</span>
              <strong className="size-guide-modal__cell-val">{dim.height}</strong>
            </div>

            <div className="size-guide-modal__cell">
              <span className="size-guide-modal__cell-label">{tr('Seat Height', 'ارتفاع المقعد')}</span>
              <strong className="size-guide-modal__cell-val">{dim.seatHeight}</strong>
            </div>

            <div className="size-guide-modal__cell">
              <span className="size-guide-modal__cell-label">{tr('Armrest Height', 'ارتفاع مسند الذراع')}</span>
              <strong className="size-guide-modal__cell-val">{dim.armHeight}</strong>
            </div>

            <div className="size-guide-modal__cell">
              <span className="size-guide-modal__cell-label">{tr('Piece Net Weight', 'الوزن الصافي للقطعة')}</span>
              <strong className="size-guide-modal__cell-val">{dim.weight}</strong>
            </div>
          </div>

          {/* Delivery & Passage Verification Box */}
          <div className="size-guide-modal__doorway-card">
            <div className="d-flex align-items-center gap-3">
              <div className="size-guide-modal__doorway-icon">
                <i className="ri-door-closed-line"></i>
              </div>
              <div>
                <h5 className="mb-1 text-dark fw-bold">{tr('Delivery Passage Guarantee', 'ضمان مرور التوصيل')}</h5>
                <p className="mb-0 text-muted small">
                  {tr(
                    'Requires a minimum hallway/entry door clearance of ',
                    'يتطلب ألا يقل عرض الممر أو باب المدخل عن '
                  )}
                  <strong>{dim.doorwayMin}</strong>.{' '}
                  {tr(
                    'Our White-Glove team will unbox, assemble, and position the piece in your sanctuary.',
                    'سيتولى فريق التوصيل المؤمّن فكّ التغليف والتركيب ووضع القطعة في مكانها داخل منزلك.'
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Bespoke Tailoring CTA */}
          <div className="size-guide-modal__custom-cta">
            <div>
              <strong className="d-block text-dark">{tr('Need Bespoke Custom Dimensions?', 'تحتاج إلى أبعاد مخصصة حسب الطلب؟')}</strong>
              <span className="text-muted small">
                {tr(
                  'Our master artisans can modify dimensions, fabrics, and solid wood species to your exact architectural blueprints.',
                  'يستطيع حرفيونا المهرة تعديل الأبعاد والأقمشة وأنواع الخشب الصلب وفق مخططاتك المعمارية بدقة.'
                )}
              </span>
            </div>
            <a
              href="https://wa.me/201000000000?text=Hello%20L'Habilleur,%20I%20am%20interested%20in%20a%20bespoke%20dimension%20consultation"
              target="_blank"
              rel="noreferrer"
              className="btn btn-dark btn-sm px-3 text-nowrap"
            >
              <i className="ri-whatsapp-line me-1 text-success"></i> {tr('Bespoke Inquiry', 'استفسار عن التفصيل')}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SizeGuideModal;
