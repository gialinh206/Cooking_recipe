import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useFetch } from "../hooks/useFetch";
import { useDebounce } from "../hooks/useDebounce";
import RecipeFilterBar from "../components/RecipeFilterBar.jsx";
import RecipeGrid from "../components/RecipeGrid.jsx";
import Pagination from "../components/Pagination.jsx";
import Spinner from "../components/Spinner.jsx";

// Bộ lọc được lưu trên URL: /recipes?q=trung&category=...&maxTime=30&page=2
// => gửi link cho người khác vẫn ra đúng kết quả, F5 hoặc nút Back không mất bộ lọc.
const RecipeList = () => {
  const [params, setParams] = useSearchParams();

  const urlQ = params.get("q") || "";
  const category = params.get("category") || "";
  const maxTime = params.get("maxTime") || "";
  const difficulty = params.get("difficulty") || "";
  const itemsParam = params.get("items") || "";
  const page = Number(params.get("page")) || 1;
  const ingredients = useMemo(
    () => (itemsParam ? itemsParam.split(",") : []),
    [itemsParam],
  );

  const [qInput, setQInput] = useState(urlQ); // ô gõ phản hồi tức thì
  const debouncedQ = useDebounce(qInput, 400); // chỉ ghi lên URL sau khi ngừng gõ

  const update = useCallback(
    (patch) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(patch).forEach(([k, v]) =>
            v ? next.set(k, v) : next.delete(k),
          );
          return next;
        },
        { replace: true },
      ),
    [setParams],
  );

  // Gõ xong -> ghi lên URL (về trang 1)
  useEffect(() => {
    if (debouncedQ !== urlQ) update({ q: debouncedQ, page: "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ]);

  // URL bị đổi từ bên ngoài (bấm "Công thức" trên menu, link từ trang chủ...) -> cập nhật ô gõ
  useEffect(() => {
    if (urlQ !== debouncedQ) setQInput(urlQ);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlQ]);

  const hasIngredients = ingredients.length > 0;
  const url = hasIngredients ? "/recipes/search-by-ingredients" : "/recipes";
  // useMemo: giữ tham chiếu ổn định, chỉ tạo lại khi bộ lọc thật sự đổi
  const query = useMemo(
    () =>
      hasIngredients
        ? { items: ingredients.join(","), page }
        : { q: urlQ, category, maxTime, difficulty, page },
    [hasIngredients, ingredients, urlQ, category, maxTime, difficulty, page],
  );

  const { data, loading, error } = useFetch(url, query);
  const { data: cats } = useFetch("/categories");

  const handleChange = ({ q, ingredients: ing, ...rest }) => {
    if (q !== undefined) setQInput(q);
    if (ing !== undefined) update({ items: ing.join(","), page: "" });
    if (Object.keys(rest).length) update({ ...rest, page: "" });
  };
  const handleReset = () => {
    setQInput("");
    setParams({}, { replace: true });
  };
  const handlePage = (p) => {
    update({ page: p > 1 ? String(p) : "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Công thức</h1>
        <Link to="/recipes/new" className="btn">
          + Thêm công thức của bạn
        </Link>
      </div>
      <RecipeFilterBar
        filters={{ q: qInput, category, maxTime, difficulty, ingredients }}
        categories={cats?.data}
        onChange={handleChange}
        onReset={handleReset}
      />
      {hasIngredients && (
        <p className="mb-2 text-sm text-gray-500">
          Đang tìm theo nguyên liệu (bỏ qua các bộ lọc khác).
        </p>
      )}
      {loading && <Spinner />}
      {error && (
        <p className="text-red-600" role="alert">
          {error}
        </p>
      )}
      {data && !loading && (
        <>
          <p className="mb-2 text-sm text-gray-500">{data.total} kết quả</p>
          <RecipeGrid recipes={data.data} />
          <Pagination
            page={data.page}
            pages={data.pages}
            onChange={handlePage}
          />
        </>
      )}
    </>
  );
};
export default RecipeList;
