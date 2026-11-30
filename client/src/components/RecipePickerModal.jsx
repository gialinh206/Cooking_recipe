import { useState } from "react";
import Modal from "./Modal.jsx";
import SearchBox from "./SearchBox.jsx";
import Spinner from "./Spinner.jsx";
import { useFetch } from "../hooks/useFetch";
import { useDebounce } from "../hooks/useDebounce";

const RecipePickerModal = ({ onPick, onClose }) => {
  const [tab, setTab] = useState("favorites"); // 'favorites' | 'all'
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q);
  const favs = useFetch("/favorites");
  const all = useFetch(
    "/recipes",
    { q: debouncedQ, limit: 10 },
    { skip: tab !== "all" },
  );

  const loading = tab === "favorites" ? favs.loading : all.loading;
  const list =
    tab === "favorites"
      ? (favs.data?.data.map((f) => f.recipe) ?? [])
      : (all.data?.data ?? []);

  const tabClass = (t) => (tab === t ? "btn" : "btn-outline");

  return (
    <Modal title="Chọn món cho bữa ăn" onClose={onClose}>
      <div className="mb-3 flex gap-2">
        <button
          type="button"
          className={tabClass("favorites")}
          onClick={() => setTab("favorites")}
        >
          Yêu thích
        </button>
        <button
          type="button"
          className={tabClass("all")}
          onClick={() => setTab("all")}
        >
          Tất cả món
        </button>
      </div>
      {tab === "all" && <SearchBox value={q} onChange={setQ} />}
      {loading ? (
        <Spinner />
      ) : (
        <ul className="mt-3 space-y-1">
          {list.map((r) => (
            <li key={r._id}>
              <button
                type="button"
                className="w-full rounded p-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700"
                onClick={() => onPick(r)}
              >
                {r.title}
              </button>
            </li>
          ))}
          {list.length === 0 && (
            <li className="p-2 text-gray-500">
              {tab === "favorites"
                ? 'Bạn chưa có món yêu thích, hãy sang tab "Tất cả món".'
                : "Không tìm thấy món nào."}
            </li>
          )}
        </ul>
      )}
    </Modal>
  );
};
export default RecipePickerModal;
