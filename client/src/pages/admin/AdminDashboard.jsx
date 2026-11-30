import { useFetch } from "../../hooks/useFetch";
import StatCard from "../../components/StatCard.jsx";
import Spinner from "../../components/Spinner.jsx";

const AdminDashboard = () => {
  const overview = useFetch("/admin/stats/overview");
  const top = useFetch("/admin/stats/top-rated");
  const data = overview.data;
  const maxCat = Math.max(1, ...(data?.byCategory.map((c) => c.count) ?? [0]));

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Thống kê</h1>
      {overview.error && (
        <p className="text-red-600" role="alert">
          {overview.error}
        </p>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Người dùng" value={data?.users ?? "-"} />
        <StatCard label="Công thức đã duyệt" value={data?.approved ?? "-"} />
        <StatCard label="Chờ duyệt" value={data?.pending ?? "-"} />
        <StatCard label="Đánh giá" value={data?.reviews ?? "-"} />
      </div>

      <section className="mb-6">
        <h2 className="mb-2 text-lg font-semibold">Công thức theo loại món</h2>
        {overview.loading && <Spinner />}
        <ul className="space-y-2">
          {data?.byCategory.map((c) => (
            <li key={c.name} className="flex items-center gap-2">
              <span className="w-28 shrink-0">{c.name}</span>
              <div
                className="h-4 rounded bg-orange-500"
                style={{ width: `${(c.count / maxCat) * 70}%` }}
              />
              <span>{c.count}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-6">
        <h2 className="mb-2 text-lg font-semibold">Đánh giá 6 tháng gần đây</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b text-left">
                <th className="p-2">Tháng</th>
                <th className="p-2">Số đánh giá</th>
                <th className="p-2">Điểm TB</th>
              </tr>
            </thead>
            <tbody>
              {data?.reviewsByMonth.map((m) => (
                <tr
                  key={m._id}
                  className="border-b border-gray-200 dark:border-gray-700"
                >
                  <td className="p-2">{m._id}</td>
                  <td className="p-2">{m.count}</td>
                  <td className="p-2">{m.avg.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">
          Món được đánh giá cao nhất
        </h2>
        {top.loading && <Spinner />}
        {top.error && (
          <p className="text-red-600" role="alert">
            {top.error}
          </p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b text-left">
                <th className="p-2">Món</th>
                <th className="p-2">Điểm TB</th>
                <th className="p-2">Lượt đánh giá</th>
              </tr>
            </thead>
            <tbody>
              {top.data?.data.map((r) => (
                <tr
                  key={r._id}
                  className="border-b border-gray-200 dark:border-gray-700"
                >
                  <td className="p-2">{r.title}</td>
                  <td className="p-2">{r.avg}</td>
                  <td className="p-2">{r.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};
export default AdminDashboard;
