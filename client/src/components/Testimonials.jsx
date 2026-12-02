import { useState } from "react";

const PEOPLE = [
  {
    name: "Minh Anh",
    color: "#F6D9DB",
    text: "Từ ngày có sổ, mình không còn lục tin nhắn tìm công thức của mẹ nữa. Mọi thứ nằm gọn một chỗ.",
  },
  {
    name: "Quốc Bảo",
    color: "#E8C48F",
    text: "Danh sách đi chợ tự gộp nguyên liệu trùng nên mỗi tuần mình đi chợ một lần là đủ.",
  },
  {
    name: "Thu Hà",
    color: "#C9DDB4",
    text: "Nhập mấy món đang có trong tủ lạnh là có ngay gợi ý hôm nay nấu gì, rất tiện.",
  },
];

const Testimonials = () => {
  const [i, setI] = useState(0);
  return (
    <div>
      {/* key đổi thì CSS animation chạy lại, tạo hiệu ứng chuyển câu */}
      <blockquote
        key={i}
        className="font-display quote-swap min-h-[8.5rem] text-xl leading-relaxed"
      >
        “{PEOPLE[i].text}”{" "}
        <span className="font-sans text-base text-gray-500">
          — {PEOPLE[i].name}
        </span>
      </blockquote>
      <div className="mt-4 flex gap-3" role="group" aria-label="Chọn nhận xét">
        {PEOPLE.map((p, idx) => (
          <button
            key={p.name}
            type="button"
            aria-label={p.name}
            aria-pressed={idx === i}
            onClick={() => setI(idx)}
            style={{ background: p.color }}
            className={`h-12 w-12 rounded-full font-bold text-gray-800 transition ${idx === i ? "scale-110 ring-2 ring-orange-600" : "opacity-60 hover:opacity-100"}`}
          >
            {p.name.split(" ").pop()[0]}
          </button>
        ))}
      </div>
    </div>
  );
};
export default Testimonials;
