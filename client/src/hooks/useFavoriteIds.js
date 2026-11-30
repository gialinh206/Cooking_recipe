import { useMemo } from "react";
import { useFetch } from "./useFetch";
import { useAuth } from "../context/AuthContext.jsx";

// Lấy danh sách id món yêu thích MỘT lần, các nơi khác chỉ việc ids.has(id)
export const useFavoriteIds = () => {
  const { user } = useAuth();
  const { data, refetch } = useFetch("/favorites", {}, { skip: !user });
  const ids = useMemo(
    () => new Set((data?.data || []).map((f) => f.recipe._id)),
    [data],
  );
  return { ids, refetch };
};
