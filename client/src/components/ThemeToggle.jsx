import { useTheme } from "../context/ThemeContext.jsx";

const ThemeToggle = () => {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Đổi giao diện sáng/tối"
      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gray-200 bg-white transition hover:border-orange-300 dark:border-gray-700 dark:bg-gray-900"
    >
      {theme === "dark" ? "○" : "◉"}
    </button>
  );
};
export default ThemeToggle;
