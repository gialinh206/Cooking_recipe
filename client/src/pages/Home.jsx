import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFetch } from "../hooks/useFetch";
import RecipeGrid from "../components/RecipeGrid.jsx";
import Spinner from "../components/Spinner.jsx";

const Home = () => {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const top = useFetch("/recipes", { sort: "rating", limit: 4 });
  const latest = useFetch("/recipes", { limit: 4 });
  const cats = useFetch("/categories");

  const handleSearch = (e) => {
    e.preventDefault();
    const keyword = q.trim();
    navigate(
      keyword ? `/recipes?q=${encodeURIComponent(keyword)}` : "/recipes",
    );
  };

  return (
    <>
      <section className="rounded-lg bg-orange-50 px-4 py-10 text-center dark:bg-gray-800">
        <h1 className="text-3xl font-bold">Hôm nay nấu gì?</h1>
        <p className="mt-2 text-gray-500">
          Tìm công thức theo tên món hoặc nguyên liệu đang có trong bếp.
        </p>
        <form
          onSubmit={handleSearch}
          className="mx-auto mt-5 flex max-w-xl gap-2"
          role="search"
        >
          <label htmlFor="home-search" className="sr-only">
            Tìm công thức
          </label>
          <input
            id="home-search"
            className="input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Nhập tên món..."
          />
          <button type="submit" className="btn">
            Tìm
          </button>
        </form>
      </section>

      <section className="my-8">
        <h2 className="mb-3 text-xl font-semibold">Loại món</h2>
        <div className="flex flex-wrap gap-2">
          {cats.data?.data.map((c) => (
            <Link
              key={c._id}
              to={`/recipes?category=${c._id}`}
              className="rounded-full border border-gray-300 px-4 py-1 hover:bg-orange-100 dark:border-gray-600 dark:hover:bg-gray-700"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Được đánh giá cao</h2>
          <Link to="/recipes" className="text-sm text-orange-600">
            Xem tất cả →
          </Link>
        </div>
        {top.loading && <Spinner />}
        {top.error && (
          <p className="text-red-600" role="alert">
            {top.error}
          </p>
        )}
        {top.data && <RecipeGrid recipes={top.data.data} />}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Mới đăng</h2>
        {latest.loading && <Spinner />}
        {latest.error && (
          <p className="text-red-600" role="alert">
            {latest.error}
          </p>
        )}
        {latest.data && <RecipeGrid recipes={latest.data.data} />}
      </section>
    </>
  );
};
export default Home;
