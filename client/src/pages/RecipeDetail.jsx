import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import { useFetch } from "../hooks/useFetch";
import { useFavoriteIds } from "../hooks/useFavoriteIds";
import { useAuth } from "../context/AuthContext.jsx";
import IngredientList from "../components/IngredientList.jsx";
import StepList from "../components/StepList.jsx";
import StarRating from "../components/StarRating.jsx";
import ReviewForm from "../components/ReviewForm.jsx";
import ReviewList from "../components/ReviewList.jsx";
import FavoriteButton from "../components/FavoriteButton.jsx";
import Spinner from "../components/Spinner.jsx";
import { imgUrl, DIFFICULTY, STATUS } from "../utils/helpers";

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    data: recipe,
    loading,
    error,
    refetch: refetchRecipe,
  } = useFetch(`/recipes/${id}`);
  const reviews = useFetch(`/recipes/${id}/reviews`);
  const { ids: favIds, refetch: refetchFavs } = useFavoriteIds();
  const [msg, setMsg] = useState("");

  if (loading) return <Spinner />;
  if (error)
    return (
      <p className="text-red-600" role="alert">
        {error}
      </p>
    );

  const canEdit =
    user && (user.role === "admin" || user._id === recipe.author._id);
  const hasReviewed =
    user && reviews.data?.data.some((r) => r.user?._id === user._id);

  const handleDelete = async () => {
    if (!window.confirm("Xóa công thức này?")) return;
    try {
      await api.delete(`/recipes/${id}`);
      navigate("/my-recipes");
    } catch (err) {
      setMsg(errMsg(err));
    }
  };
  // Sau khi đánh giá: tải lại danh sách review VÀ điểm trung bình của món
  const handleReviewed = () => {
    reviews.refetch();
    refetchRecipe();
  };

  return (
    <article className="space-y-4">
      <img
        src={imgUrl(recipe.image)}
        alt={recipe.title}
        className="h-64 w-full rounded object-cover"
      />
      <h1 className="text-3xl font-bold">{recipe.title}</h1>
      <p className="text-gray-500">
        {recipe.category?.name} · ⏱ {recipe.cookTime} phút ·{" "}
        {DIFFICULTY[recipe.difficulty]} · {recipe.servings}{" "}
        {recipe.servingUnit || "khẩu phần"}
        {recipe.calories
          ? ` · ~${recipe.calories} kcal/${recipe.calorieUnit || "phần"}`
          : ""}
        {recipe.timeNote ? ` (${recipe.timeNote})` : ""} · bởi{" "}
        {recipe.author?.name}
      </p>
      <div className="flex items-center gap-2">
        <StarRating value={recipe.avgRating} readOnly />
        <span>({recipe.ratingCount} đánh giá)</span>
      </div>
      {recipe.status !== "approved" && (
        <p className="rounded bg-yellow-100 p-2 text-yellow-800">
          Trạng thái: {STATUS[recipe.status]}
        </p>
      )}
      <p>{recipe.description}</p>
      {msg && (
        <p className="text-red-600" role="alert">
          {msg}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {user && recipe.status === "approved" && (
          <FavoriteButton
            recipeId={id}
            initialIsFav={favIds.has(id)}
            onChanged={refetchFavs}
          />
        )}
        {canEdit && (
          <>
            <Link to={`/recipes/${id}/edit`} className="btn-outline">
              Sửa
            </Link>
            <button
              type="button"
              className="btn-outline text-red-600"
              onClick={handleDelete}
            >
              Xóa
            </button>
          </>
        )}
      </div>
      <section>
        <h2 className="mb-2 text-xl font-semibold">Nguyên liệu</h2>
        <IngredientList ingredients={recipe.ingredients} />
      </section>
      <section>
        <h2 className="mb-2 text-xl font-semibold">Cách làm</h2>
        <StepList steps={recipe.steps} />
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Đánh giá</h2>
        {!user && (
          <p>
            <Link to="/login" className="text-orange-600">
              Đăng nhập
            </Link>{" "}
            để đánh giá.
          </p>
        )}
        {user && recipe.status === "approved" && !hasReviewed && (
          <ReviewForm recipeId={id} onDone={handleReviewed} />
        )}
        {hasReviewed && (
          <p className="text-green-600">Bạn đã đánh giá món này.</p>
        )}
        <ReviewList reviews={reviews.data?.data} />
      </section>
    </article>
  );
};
export default RecipeDetail;
