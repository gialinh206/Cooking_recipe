import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  fetchMealPlan,
  saveMealPlan,
  setSlot,
  clearSlot,
  clearAll,
  setWeekStart,
} from "../store/mealPlanSlice";
import MealPlanGrid from "../components/MealPlanGrid.jsx";
import RecipePickerModal from "../components/RecipePickerModal.jsx";
import Spinner from "../components/Spinner.jsx";
import { addWeeks } from "../utils/helpers";

const MealPlanner = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { weekStart, slots, status, saved, error } = useSelector(
    (s) => s.mealPlan,
  );
  const [picking, setPicking] = useState(null); // { day, meal }

  useEffect(() => {
    dispatch(fetchMealPlan(weekStart));
  }, [dispatch, weekStart]);

  // Cảnh báo khi đóng/tải lại tab lúc chưa lưu (có cleanup gỡ listener)
  useEffect(() => {
    if (saved) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saved]);

  // useMemo: bảng tra cứu "day-meal" -> recipe để mỗi ô tra cứu O(1)
  const lookup = useMemo(
    () =>
      Object.fromEntries(slots.map((s) => [`${s.day}-${s.meal}`, s.recipe])),
    [slots],
  );

  const changeWeek = (n) => {
    if (
      !saved &&
      !window.confirm("Thực đơn tuần này chưa lưu. Vẫn chuyển tuần?")
    )
      return;
    dispatch(setWeekStart(addWeeks(weekStart, n)));
  };
  const handlePick = (recipe) => {
    dispatch(setSlot({ ...picking, recipe }));
    setPicking(null);
  };
  const handleClearAll = () => {
    if (slots.length && window.confirm("Xóa toàn bộ thực đơn của tuần này?"))
      dispatch(clearAll());
  };
  // Danh sách đi chợ tính từ dữ liệu đã lưu, nên lưu trước khi chuyển trang
  const goShopping = async () => {
    if (!saved) {
      const res = await dispatch(saveMealPlan());
      if (res.error) return;
    }
    navigate("/shopping-list");
  };

  return (
    <>
      <h1 className="mb-3 text-2xl font-bold">Thực đơn tuần</h1>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn-outline"
          onClick={() => changeWeek(-1)}
        >
          ← Tuần trước
        </button>
        <span>Tuần bắt đầu {weekStart}</span>
        <button
          type="button"
          className="btn-outline"
          onClick={() => changeWeek(1)}
        >
          Tuần sau →
        </button>
        <div className="ml-auto flex flex-wrap gap-2">
          <button
            type="button"
            className="btn-outline"
            onClick={handleClearAll}
            disabled={slots.length === 0}
          >
            Xóa cả tuần
          </button>
          <button
            type="button"
            className="btn-outline"
            onClick={goShopping}
            disabled={slots.length === 0}
          >
            Danh sách đi chợ →
          </button>
          <button
            type="button"
            className="btn"
            disabled={saved || status === "saving"}
            onClick={() => dispatch(saveMealPlan())}
          >
            {status === "saving"
              ? "Đang lưu..."
              : saved
                ? "Đã lưu"
                : "Lưu thực đơn"}
          </button>
        </div>
      </div>
      {!saved && (
        <p className="mb-2 text-sm text-yellow-700">Có thay đổi chưa lưu.</p>
      )}
      {error && (
        <p className="text-red-600" role="alert">
          {error}
        </p>
      )}
      {status === "loading" ? (
        <Spinner />
      ) : (
        <MealPlanGrid
          lookup={lookup}
          onPick={(day, meal) => setPicking({ day, meal })}
          onClear={(day, meal) => dispatch(clearSlot({ day, meal }))}
        />
      )}
      {picking && (
        <RecipePickerModal
          onPick={handlePick}
          onClose={() => setPicking(null)}
        />
      )}
    </>
  );
};
export default MealPlanner;
