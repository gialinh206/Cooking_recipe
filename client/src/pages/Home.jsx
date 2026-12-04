import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFetch } from "../hooks/useFetch";
import { useParallax } from "../hooks/useParallax";
import DishPlate from "../components/DishPlate.jsx";
import Reveal from "../components/Reveal.jsx";
import Testimonials from "../components/Testimonials.jsx";
import Spinner from "../components/Spinner.jsx";
import { imgUrl } from "../utils/helpers";

const FEATURES = [
  {
    title: "Lưu và phân loại",
    text: "Đăng công thức của riêng bạn, đánh dấu món yêu thích.",
  },
  {
    title: "Tìm theo nguyên liệu",
    text: "Nhập thứ đang có, món khớp nhiều nhất hiện đầu tiên.",
  },
  {
    title: "Thực đơn tuần",
    text: "Xếp 7 ngày × 3 bữa, kéo món từ danh sách yêu thích.",
  },
  {
    title: "Danh sách đi chợ",
    text: "Tự gộp nguyên liệu trùng tên, cùng đơn vị.",
  },
];

const Home = () => {
  const navigate = useNavigate();
  const pageRef = useRef(null);
  useParallax(pageRef);

  const [q, setQ] = useState("");
  const [tab, setTab] = useState(0);
  const cats = useFetch("/categories");
  const tabs = cats.data?.data ?? [];
  const current = tabs[tab];
  const dishes = useFetch(
    "/recipes",
    { category: current?._id, sort: "rating", limit: 3 },
    { skip: !current },
  );
  const featured = useFetch("/recipes", { sort: "rating", limit: 1 });

  const handleSearch = (e) => {
    e.preventDefault();
    const keyword = q.trim();
    navigate(
      keyword ? `/recipes?q=${encodeURIComponent(keyword)}` : "/recipes",
    );
  };

  return (
    <div ref={pageRef}>
      {/* ===== Hero ===== */}
      <section className="relative grid items-center gap-10 py-10 md:grid-cols-[1.1fr_.9fr] md:py-16">
        <div>
          <span className="fade-up inline-block rounded-full bg-rose-100 px-4 py-1 text-sm font-bold text-rose-900">
            Sổ tay nấu ăn của riêng bạn
          </span>
          <h1
            className="font-display fade-up my-5 text-4xl font-bold leading-tight md:text-6xl"
            style={{ "--d": ".1s" }}
          >
            Mọi món ngon,
            <br />
            gọn trong một cuốn sổ.
          </h1>
          <p
            className="fade-up max-w-md text-lg text-gray-500"
            style={{ "--d": ".2s" }}
          >
            72 công thức Việt, Tây và tráng miệng. Tìm theo tên món hoặc nguyên
            liệu đang có trong bếp.
          </p>
          <form
            onSubmit={handleSearch}
            className="fade-up mt-6 flex max-w-md gap-2"
            style={{ "--d": ".3s" }}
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
          <div
            className="fade-up mt-4 flex flex-wrap gap-3"
            style={{ "--d": ".4s" }}
          >
            <Link
              to="/meal-plan"
              className="rounded-full bg-[#a63849] px-8 py-4 font-bold text-white transition hover:bg-[#922f3f]"
            >
              Bắt đầu viết sổ
            </Link>
            <Link
              to="/recipes"
              className="rounded-full border-2 border-[#4b3027] px-8 py-4 font-semibold text-[#4b3027] transition hover:bg-[#f1e7dc] dark:text-white dark:border-gray-500"
            >
              Xem món mẫu
            </Link>
          </div>
        </div>
        <div
          className="fade-up relative grid aspect-[4/4] place-items-center rounded-b-[44px] rounded-t-[50%] bg-[#f7ecdf] p-6 dark:bg-gray-800"
          style={{ "--d": ".25s" }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[12%] inset-y-[4%] bg-[#ead7c2] dark:bg-gray-700"
          />
          <img
            src="/hero.png"
            alt="Phới lồng, spatula và muỗng gỗ buộc nơ hồng"
            className="relative z-10 mx-auto w-full max-w-xs"
            data-speed="-0.06"
            data-rot="-0.6"
          />
        </div>
      </section>

      {/* ===== Tính năng ===== */}
      <section className="relative py-12">
        <Reveal as="h2" className="text-center text-3xl font-bold md:text-4xl">
          Một cuốn sổ, đủ mọi việc trong bếp
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, idx) => (
            <Reveal
              key={f.title}
              delay={idx * 0.1}
              className="rounded-2xl border border-gray-200 p-6 transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-700"
            >
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-1 text-gray-500">{f.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ===== Trong sổ có những món gì ===== */}
      <section className="relative py-12 text-center">
        <Reveal as="h2" className="text-3xl font-bold md:text-4xl">
          Trong sổ có những món gì
        </Reveal>
        <div
          className="my-6 flex flex-wrap justify-center gap-2"
          role="tablist"
          aria-label="Nhóm món"
        >
          {tabs.map((c, idx) => (
            <button
              key={c._id}
              type="button"
              role="tab"
              aria-selected={idx === tab}
              onClick={() => setTab(idx)}
              className={`rounded-full border px-6 py-3 font-semibold transition ${
                idx === tab
                  ? "border-[#a63849] bg-[#a63849] text-white"
                  : "border-[#e5d7c8] bg-transparent text-[#4b3027] hover:bg-[#f1e7dc] dark:text-white dark:border-gray-600"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
        {dishes.loading && <Spinner />}
        {dishes.error && (
          <p className="text-red-600" role="alert">
            {dishes.error}
          </p>
        )}
        {/* key theo tab để hiệu ứng xuất hiện chạy lại mỗi lần đổi nhóm */}
        <div key={current?._id} className="mt-8 grid gap-8 sm:grid-cols-3">
          {dishes.data?.data.map((r, idx) => (
            <DishPlate key={r._id} recipe={r} delay={idx * 0.12} />
          ))}
        </div>
        <Link
          to={current ? `/recipes?category=${current._id}` : "/recipes"}
          className="btn-outline mt-8 inline-block dark:border-white-600 dark:text-white dark:hover:bg-white-800"
        >
          Xem thêm {current?.name}
        </Link>
      </section>

      {/* ===== Cảm nhận ===== */}
      <section className="relative grid items-center gap-10 py-12 md:grid-cols-[.8fr_1.2fr]">
        <div className="mx-auto w-full max-w-xs">
          <div
            className="plate"
            style={{ width: "100%" }}
            data-speed="-0.05"
            data-rot="1.2"
          >
            <img
              src={imgUrl(featured.data?.data[0]?.image || "/recipes/01.jpg")}
              alt={featured.data?.data[0]?.title ?? "Món ăn nổi bật"}
            />
          </div>
        </div>
        <Reveal>
          <h2 className="mb-6 text-3xl font-bold md:text-4xl">
            Mọi người nói gì
          </h2>
          <Testimonials />
        </Reveal>
      </section>
    </div>
  );
};
export default Home;
