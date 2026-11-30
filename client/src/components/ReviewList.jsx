import ReviewItem from "./ReviewItem.jsx";

const ReviewList = ({ reviews = [] }) =>
  reviews.length === 0 ? (
    <p className="text-gray-500">
      Chưa có đánh giá nào. Hãy là người đầu tiên!
    </p>
  ) : (
    <div className="space-y-3">
      {reviews.map((r) => (
        <ReviewItem key={r._id} review={r} />
      ))}
    </div>
  );
export default ReviewList;
