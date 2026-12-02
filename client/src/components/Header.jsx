import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import Icon from "./Icon.jsx";

const MY_LINKS = [
  { to: "/my-recipes", label: "Công thức của tôi", icon: "book" },
  { to: "/favorites", label: "Yêu thích", icon: "heart" },
  { to: "/meal-plan", label: "Thực đơn tuần", icon: "calendar" },
  { to: "/shopping-list", label: "Đi chợ", icon: "cart" },
];

const pill = (active) =>
  `inline-flex items-center gap-2 whitespace-nowrap px-3 py-2 text-sm font-bold transition ${
    active
      ? "text-[#a63849]"
      : "text-[#4b3027] dark:text-white hover:text-[#a63849]"
  }`;

const subLink = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold ${
    isActive
      ? "bg-orange-50 text-orange-700 dark:bg-gray-800 dark:text-orange-300"
      : "text-gray-700 hover:bg-orange-50 dark:text-gray-200 dark:hover:bg-gray-800"
  }`;

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false); // menu mobile
  const [menuOpen, setMenuOpen] = useState(false); // dropdown "Sổ tay của tôi"
  const [q, setQ] = useState("");
  const menuRef = useRef(null);

  // Đổi trang thì đóng mọi menu
  useEffect(() => {
    setOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  // Dropdown: bấm ra ngoài hoặc nhấn Esc thì đóng (có cleanup gỡ listener)
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };
  const handleSearch = (e) => {
    e.preventDefault();
    const keyword = q.trim();
    navigate(
      keyword ? `/recipes?q=${encodeURIComponent(keyword)}` : "/recipes",
    );
    setOpen(false);
  };

  const inMyArea = MY_LINKS.some((l) => location.pathname.startsWith(l.to));

  return (
    <header className="font-ui relative border-b border-[#e8ddd0] bg-[#f5efe7] dark:bg-gray-900">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2"
          aria-label="Sổ tay nấu ăn - Trang chủ"
        >
          <img src="/favicon.png" alt="" className="h-10 w-10 object-contain" />
          <span className="font-display text-2xl leading-none text-[#4b3027] dark:text-white">
            Sổ tay nấu ăn
          </span>
        </Link>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-full border border-gray-200 bg-white xl:hidden dark:border-gray-700 dark:bg-gray-900"
          onClick={() => setOpen((o) => !o)}
          aria-label="Mở menu"
          aria-expanded={open}
          aria-controls="main-menu"
        >
          <Icon name={open ? "close" : "menu"} className="h-5 w-5" />
        </button>

        <div
          id="main-menu"
          className={`${open ? "flex" : "hidden"} absolute left-0 right-0 top-full z-40 flex-col gap-3 border-b-2 border-orange-500 bg-white p-4 shadow-lg dark:bg-gray-900 xl:static xl:z-auto xl:flex xl:flex-1 xl:flex-row xl:items-center xl:justify-end xl:gap-3 xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none xl:dark:bg-transparent`}
        >
          <nav
            aria-label="Menu chính"
            className="flex flex-col gap-2 xl:flex-row xl:items-center"
          >
            <NavLink to="/recipes" className={({ isActive }) => pill(isActive)}>
              Công thức
            </NavLink>

            {user && (
              <>
                {/* Mobile: liệt kê phẳng */}
                <div className="flex flex-col gap-2 xl:hidden">
                  {MY_LINKS.map((l) => (
                    <NavLink
                      key={l.to}
                      to={l.to}
                      className={({ isActive }) => pill(isActive)}
                    >
                      <Icon name={l.icon} /> {l.label}
                    </NavLink>
                  ))}
                </div>
                {/* Máy tính: gom vào dropdown "Sổ tay của tôi" */}
                <div ref={menuRef} className="relative hidden xl:block">
                  <button
                    type="button"
                    className={pill(inMyArea || menuOpen)}
                    aria-haspopup="true"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((o) => !o)}
                  >
                    <Icon name="book" /> Sổ tay của tôi{" "}
                    <Icon name="chevron" className="h-3.5 w-3.5" />
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-gray-200 bg-white p-2 shadow-lg dark:border-gray-700 dark:bg-gray-900">
                      {MY_LINKS.map((l) => (
                        <NavLink key={l.to} to={l.to} className={subLink}>
                          <Icon name={l.icon} /> {l.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {user?.role === "admin" && (
              <NavLink to="/admin" className={({ isActive }) => pill(isActive)}>
                <Icon name="shield" /> Admin
              </NavLink>
            )}
            <NavLink to="/recipes/new" className="btn gap-2 whitespace-nowrap">
              <Icon name="plus" /> Thêm công thức
            </NavLink>
          </nav>

          <form
            role="search"
            onSubmit={handleSearch}
            className="flex items-center rounded-full border border-gray-200 bg-orange-50/40 pl-4 pr-1 dark:border-gray-700 dark:bg-gray-800"
          >
            <label htmlFor="header-search" className="sr-only">
              Tìm kiếm công thức
            </label>
            <input
              id="header-search"
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nhập từ tìm kiếm"
              className="min-w-0 flex-1 bg-transparent py-2 text-sm font-semibold outline-none placeholder:text-gray-400 xl:w-44"
            />
            <button
              type="submit"
              aria-label="Tìm kiếm"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#a63849] transition-colors hover:text-[#922f3f]"
            >
              <Icon name="search" className="h-5 w-5" />
            </button>
          </form>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <button
                type="button"
                className={`${pill(false)} min-w-0 flex-1 xl:flex-none`}
                onClick={handleLogout}
                title={user.name}
              >
                <Icon name="user" />{" "}
                <span className="max-w-[9rem] truncate">Đăng xuất</span>
              </button>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className={({ isActive }) => pill(isActive)}
                >
                  Đăng nhập
                </NavLink>
                <NavLink
                  to="/register"
                  className={({ isActive }) =>
                    `btn ${isActive ? "ring-2 ring-[#d78a94]" : ""}`
                  }
                >
                  Đăng ký
                </NavLink>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
export default Header;
