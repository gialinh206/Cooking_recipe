const SearchBox = ({
  value,
  onChange,
  placeholder = "Tìm theo tên món...",
}) => (
  <div className="relative">
    <input
      type="search"
      className="input pr-9"
      value={value}
      placeholder={placeholder}
      aria-label="Tìm kiếm"
      onChange={(e) => onChange(e.target.value)}
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange("")}
        aria-label="Xóa từ khóa"
        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
      >
        ✕
      </button>
    )}
  </div>
);
export default SearchBox;
