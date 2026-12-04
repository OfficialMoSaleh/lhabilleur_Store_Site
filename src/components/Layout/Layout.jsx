import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Header from "../Header/Header";
import Footer from "../Footer/Footer";
import Routers from "../../routers/Routers";
import useUserSync from "../../custom-hooks/useUserSync";
import useLanguage from "../../custom-hooks/useLanguage";

const Layout = () => {
  // Syncs user's cart and wishlist with Firestore and handles logout purge
  useUserSync();
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");
  const { lang } = useLanguage();

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <>
      {!isAdminRoute && <Header />}
      <div className={isAdminRoute ? "" : "main"}>
        <Routers />
      </div>
      {!isAdminRoute && <Footer />}
    </>
  );
};

export default Layout;
