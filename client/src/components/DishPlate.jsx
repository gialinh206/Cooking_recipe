import { Link } from "react-router-dom";
import { imgUrl } from "../utils/helpers";

const DishPlate = ({ recipe, delay = 0 }) => (
  <Link
    to={`/recipes/${recipe._id}`}
    className="dish dish-in block text-center"
    style={{ "--d": `${delay}s` }}
  >
    <div className="plate">
      <img src={imgUrl(recipe.image)} alt={recipe.title} loading="lazy" />
    </div>
    <h3 className="mt-4 text-xl font-semibold">{recipe.title}</h3>
    <p className="text-sm text-gray-500">
      {recipe.cookTime >= 120
        ? `${Math.round(recipe.cookTime / 60)} giờ`
        : `${recipe.cookTime} phút`}
      {recipe.calories ? ` · ~${recipe.calories} kcal` : ""}
    </p>
  </Link>
);
export default DishPlate;
