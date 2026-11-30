import api, { errMsg } from "../api/axios";
import { useState } from "react";
import { useFetch } from "../hooks/useFetch";
import RecipeCard from "../components/RecipeCard.jsx";
import Spinner from "../components/Spinner.jsx";

const Favorites = () => {
  const { data, loading, error, refetch } = useFetch("/favorites");
  const [msg, setMsg] = useState("");

  const remove = async (recipeId) => {
    try {
      await api.delete(`/favorites/${recipeId}`);
      refetch();
    } catch (err) {
      setMsg(errMsg(err));
    }
  };

  if (loading) return <Spinner />;
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Món yêu thích</h1>
      {(error || msg) && (
        <p className="text-red-600" role="alert">
          {error || msg}
        </p>
      )}
      {data?.data.length === 0 && (
        <p className="text-gray-500">Bạn chưa lưu món nào.</p>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data?.data.map((f) => (
          <div key={f._id} className="relative">
            <RecipeCard recipe={f.recipe} />
            <button
              type="button"
              onClick={() => remove(f.recipe._id)}
              aria-label="Bỏ yêu thích"
              className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-1 text-red-600"
            >
              ♥
            </button>
          </div>
        ))}
      </div>
    </>
  );
};
export default Favorites;
