import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import NewsletterSection from "./NewsletterSection.jsx";

const HIDE_NEWSLETTER = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

const MainLayout = () => {
  const { pathname } = useLocation();
  const showNewsletter = !HIDE_NEWSLETTER.some((path) =>
    pathname.startsWith(path),
  );

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 p-4">
        <Outlet />
      </main>
      {showNewsletter && <NewsletterSection />}
      <Footer />
    </div>
  );
};

export default MainLayout;
