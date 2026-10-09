<div align="center">

# 🏛️ L'HABILLEUR | ATELIER DE MAISON
### *Curated Luxury Furnishings & Bespoke Living Sanctuaries*

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Redux Toolkit](https://img.shields.io/badge/Redux%20Toolkit-1.9.1-764ABC?style=for-the-badge&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%26%20Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![License](https://img.shields.io/badge/License-MIT-d4af37?style=for-the-badge)](LICENSE)

[**Explore Live Demonstration**](https://lhabilleur-store.vercel.app/) • [**Report Issue**](https://github.com/OfficialMoSaleh/lhabilleur_Store_Site/issues)

<br/>

![L'Habilleur Showcase](/Prev_Img.png)

</div>

---

## 📖 Executive Summary

**L'HABILLEUR** is an enterprise-grade luxury e-commerce platform and digital atelier designed for high-end home furnishings, architectural lighting, and bespoke interior appointments. Built on modern web architecture with **React 18**, **Redux Toolkit**, and **Cloud Firestore**, the platform pairs a high-contrast Parisian haute-couture aesthetic (*Midnight Obsidian `#070e1b` & Atelier Gold `#d4af37`*) with full-featured administrative governance and a seamless customer buying journey.

---

## ✨ Key Architectural Highlights

### 🛡️ 1. Master Atelier Command Center (Admin Dashboard)
A complete, high-contrast operational command cockpit accessible exclusively to authorized directors:
* **Live Orders Matrix:** Multi-criteria filtering by fulfillment status (*Pending, Processing, Shipped, Delivered, Cancelled*), timeframe selection (*Today, 7D, Month*), and bulk state updates.
* **Live Order Radar & Acoustic Bell Chime:** Synthesizes an ambient harmonic acoustic chime via the browser's *Web Audio API* when new commissions arrive, displaying floating real-time golden toasts without requiring page reloads.
* **Catalog & Live Inventory Governance:** Complete CRUD capabilities for pieces. Upload high-resolution imagery via direct file upload (Base64) or remote URLs with live preview, update noble materials, pricing, and dynamic stock quantities.
* **VIP Client Directory & Role Management:** View client order histories, lifetime expenditures, and elevate trusted accounts from *Customer* to *Atelier Administrator*.
* **Storefront Control Systems:** Dynamically toggle store status (*Online / Maintenance*), pause/resume White-Glove delivery fleets, and sync live announcement marquee messages.

### 🎟️ 2. VIP Promotional Vouchers & Discount Engine
* **Cloud Voucher Ledger:** Issue bespoke promotional codes (*e.g., `ATELIER10`, `LUXURY50`, `ROYAL20`*) with flexible deduction rules (Percentage `%` or Fixed Amount `$`).
* **Validation & Security:** Configurable order spend thresholds (*minOrderAmount*), discount caps (*maxDiscount*), and one-click pause/activation.
* **Seamless Checkout Integration:** Instant client validation in both the shopping bag and checkout drawer with itemized invoice deductions.

### 🧭 3. Multi-Stage Visual Order Journey (`OrderTracker`)
* **Real-Time Artisan Stepper:** Interactive progress milestones guiding patrons through:
  1. `Order Confirmed` — Concierge verification.
  2. `Atelier Crafting` — Handcrafted inspection & bespoke packaging.
  3. `Dispatched with Courier` — En route via White-Glove transport with tracking reference badge.
  4. `Delivered to Sanctuary` — Safely presented to customer destination.
* **Exclusive Cancellation Governance:** Order cancellation and archival permissions are strictly restricted to administrators to preserve atelier logistics integrity.

### 📐 4. Architectural Space & Dimensions Guide
* **Interactive Size Guide Modal:** Dedicated space guide on each product page providing exact piece dimensions (width, depth, height, seat elevation, net weight).
* **Metric & Imperial Toggle:** Instant switching between Centimeters (cm) and Inches (in).
* **Delivery Passage Assurance:** Calculates required doorway and corridor clearances to guarantee uninhibited installation.
* **Bespoke Commission Channel:** Direct link for custom tailoring inquiries based on architectural blueprints.

### 👤 5. Comprehensive Customer Sanctuary (Profile & Account)
* **Account Hub (`/profile`):** View personal patronage statistics, order volumes, lifetime investment, and active deliveries.
* **Address Ledger:** Save default shipping addresses with auto-population at checkout.
* **Security & Credential Management:** Secure password update directly interfaced with Firebase Authentication.
* **Official Atelier Printable Invoices:** Modal generating vector-styled printable tax invoices featuring certified authenticity seals.

---

## 🛠️ Technology Stack

| Domain | Technology |
| :--- | :--- |
| **Frontend Framework** | [React 18](https://reactjs.org/) (Create React App SPA) |
| **State Architecture** | [Redux Toolkit](https://redux-toolkit.js.org/) (Cart, Wishlist, Notifications) |
| **Cloud Database & Auth** | [Google Firebase](https://firebase.google.com/) (Cloud Firestore & Auth) |
| **Motion & Micro-interactions** | [Framer Motion](https://www.framer.com/motion/) |
| **Aesthetic Framework** | Vanilla Modular CSS + [React-Bootstrap 5](https://react-bootstrap.github.io/) |
| **Iconography** | [Remix Icon](https://remixicon.com/) |
| **Alerts & Notifications** | [React-Toastify](https://fkhadra.github.io/react-toastify/) & Web Audio API Chime |

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** (v16.x or later recommended)
* **npm** or **yarn**
* Git

### Installation

1. **Clone the Repository:**
   ```bash
   git clone https://github.com/OfficialMoSaleh/lhabilleur_Store_Site.git
   cd lhabilleur_Store_Site
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the project root:
   ```env
   PORT=3001
   ```

4. **Launch Local Development Server:**
   ```bash
   npm start
   ```
   Open [http://localhost:3001](http://localhost:3001) in your browser.

5. **Generate Production Bundle:**
   ```bash
   npm run build
   ```

---

## 🔒 Master Administrative Credentials

For demonstration and executive evaluation:

* **Portal URL:** `/login` or direct access to `/admin`
* **Administrative Email:** `admin@saleh.com`
* **Access Cipher:** `241299`

*(Authenticated directors are immediately granted access to the executive navigation dropdown and the Atelier Command Center).*

---

## 📁 Repository Structure

```
lhabilleur_Store_Site/
├── public/                 # Static assets, favicon, and HTML template
├── src/
│   ├── assets/             # Curated media, lookbooks, and brand assets
│   ├── components/
│   │   ├── Footer/         # Atelier luxury footer & warranty seals
│   │   ├── Header/         # Navigation, announcement bar, and user drawers
│   │   ├── Helmet/         # Dynamic document title & SEO head metadata
│   │   └── Ui/             # OrderTracker, SizeGuideModal, InvoiceModal, ProductCard
│   ├── custom-hooks/       # useAuth, data subscriptions
│   ├── pages/              # Home, Shop, ProductDetails, Cart, Checkout, Orders, Profile, AdminDashboard
│   ├── redux/slices/       # cartSlice, wishlistSlice
│   ├── routers/            # ProtectedRoute, AdminRoute, Router map
│   ├── services/           # productService, adminService, couponService, orderService
│   ├── styles/             # Modular CSS design system tokens
│   └── utils/              # imageHelper, stock algorithms, formatters
├── .env                    # Port & runtime configuration
├── package.json            # Project manifest & dependencies
└── README.md               # Master repository documentation
```

---

## 📄 License & Intellectual Property

Distributed under the **MIT License**. Handcrafted with precision by [Mohamed Saleh](https://github.com/OfficialMoSaleh).
All rights reserved © L'HABILLEUR Atelier de Maison.
