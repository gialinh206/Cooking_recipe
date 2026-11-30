import { useEffect, useState } from "react";
import api from "../api/axios";

// Optimistic update: đổi giao diện ngay, API lỗi thì hoàn tác
const FavoriteButton = ({ recipeId, initialIsFav = false, onChanged }) => {
  const [isFav, setIsFav] = useState(initialIsFav);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setIsFav(initialIsFav);
  }, [initialIsFav]);

  const toggle = async () => {
    const next = !isFav;
    setIsFav(next);
    setBusy(true);
    try {
      if (next) await api.post(`/favorites/${recipeId}`);
      else await api.delete(`/favorites/${recipeId}`);
      onChanged?.(next);
    } catch {
      setIsFav(!next); // hoàn tác
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className="btn-outline"
      onClick={toggle}
      disabled={busy}
      aria-pressed={isFav}
    >
      {isFav ? "♥ Bỏ yêu thích" : "♡ Yêu thích"}
    </button>
  );
};
export default FavoriteButton;
