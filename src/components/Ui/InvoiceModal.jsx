import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import "../../styles/invoice.css";

const InvoiceModal = ({ order, isOpen, onClose }) => {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Recent Order";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  return (
    <AnimatePresence>
      <div className="invoice__backdrop" onClick={onClose}>
        <motion.div
          className="invoice__modal"
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
        >
          {/* Actions Bar (Not Printed) */}
          <div className="invoice__actions-bar">
            <span className="invoice__actions-bar-title">
              <i className="ri-file-text-line"></i> Atelier Official Invoice #
              {order.orderNumber}
            </span>

            <div className="invoice__actions-btns">
              <button
                type="button"
                className="invoice__print-btn"
                onClick={handlePrint}
                title="Print or Save as PDF"
              >
                <i className="ri-printer-line"></i> Print / Save PDF
              </button>

              <button
                type="button"
                className="invoice__close-btn"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </div>

          {/* Printable Official Sheet */}
          <div className="invoice__sheet">
            {/* Header / Brand & Invoice Meta */}
            <div className="invoice__header">
              <div className="invoice__brand">
                <h2>L'HABILLEUR</h2>
                <span>ATELIER DE MAISON</span>
                <p>
                  Flagship Luxury Living Gallery
                  <br />
                  5th Settlement, New Cairo, Egypt
                  <br />
                  concierge@lhabilleur.com &bull; +20 100 000 0000
                </p>
              </div>

              <div className="invoice__meta">
                <h3 className="invoice__meta-title">Official Invoice</h3>
                <div className="invoice__meta-item">
                  Invoice No: <strong>#INV-{order.orderNumber}</strong>
                </div>
                <div className="invoice__meta-item">
                  Date: <strong>{formatDate(order.createdAt)}</strong>
                </div>
                <div className="invoice__meta-item">
                  Status:{" "}
                  <strong className="text-uppercase text-success">
                    {order.status || "Confirmed & Verified"}
                  </strong>
                </div>
              </div>
            </div>

            {/* Customer & Billing Information */}
            <div className="invoice__info-row">
              <div className="invoice__info-col">
                <h6>Billed & Shipped To</h6>
                <p>
                  <strong>{order.customerName}</strong>
                </p>
                <p>{order.shippingAddress?.address}</p>
                <p>
                  {order.shippingAddress?.city},{" "}
                  {order.shippingAddress?.country || "Egypt"}
                </p>
                <p>
                  <i className="ri-phone-line me-1"></i> {order.phoneNumber}
                </p>
                <p className="text-muted small">{order.email}</p>
              </div>

              <div className="invoice__info-col">
                <h6>Delivery & Payment Details</h6>
                <p>
                  <strong>Service:</strong> White-Glove In-Home Delivery
                </p>
                <p>
                  <strong>Payment Method:</strong> Cash on Delivery (COD)
                </p>
                <p>
                  <strong>Atelier Client ID:</strong> {order.userId?.slice(0, 10)}...
                </p>
              </div>
            </div>

            {/* Products Table */}
            <table className="invoice__table">
              <thead>
                <tr>
                  <th>Item & Specification</th>
                  <th className="text-center">Qty</th>
                  <th className="text-end">Unit Price</th>
                  <th className="text-end">Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map((item, idx) => (
                  <tr key={idx}>
                    <td>
                      <div className="invoice__item-info">
                        {item.imgUrl && (
                          <img
                            src={item.imgUrl}
                            alt={item.productName}
                            className="invoice__item-thumb"
                          />
                        )}
                        <div>
                          <strong>{item.productName}</strong>
                          <div className="text-muted small">
                            Atelier Heritage Furniture Collection
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="text-center">{item.quantity}</td>
                    <td className="text-end">${item.price}</td>
                    <td className="text-end fw-bold">
                      ${item.totalPrice || item.price * item.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Calculations Summary */}
            <div className="invoice__summary-row">
              <div className="invoice__summary-card">
                <div className="invoice__calc-row">
                  <span>Subtotal:</span>
                  <span>${order.totalAmount}</span>
                </div>
                <div className="invoice__calc-row">
                  <span>White-Glove Delivery:</span>
                  <span className="text-success fw-bold">FREE</span>
                </div>
                <div className="invoice__calc-row">
                  <span>VAT (14% Included):</span>
                  <span>$0.00</span>
                </div>
                <div className="invoice__calc-row total">
                  <span>Grand Total:</span>
                  <span>${order.totalAmount}</span>
                </div>
              </div>
            </div>

            {/* Footer Seal & Legal Warranty */}
            <div className="invoice__footer">
              <p className="invoice__warranty">
                <strong>Authenticity Guarantee:</strong> Each L'HABILLEUR piece is handcrafted with sustainable kiln-dried solid timber and artisanal textiles. Includes our official 5-Year Structural Frame Warranty and 30-Day Comfort Trial.
              </p>

              <div className="invoice__stamp">
                Certified Authentic
                <br />
                L'HABILLEUR ATELIER
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default InvoiceModal;
