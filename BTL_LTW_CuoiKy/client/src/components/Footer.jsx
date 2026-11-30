import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="border-t border-gray-200 p-6 text-sm text-gray-500 dark:border-gray-700">
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 sm:flex-row">
      <p> Sổ tay công thức nấu ăn - Bài tập lớn Lập trình Web</p>
      <nav aria-label="Liên kết nhanh" className="flex gap-4">
        <Link to="/" className="hover:text-orange-600">
          Trang chủ
        </Link>
        <Link to="/recipes" className="hover:text-orange-600">
          Công thức
        </Link>
      </nav>
    </div>
  </footer>
);
export default Footer;
