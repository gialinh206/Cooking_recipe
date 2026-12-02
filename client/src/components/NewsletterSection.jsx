import { useState } from "react";
import api, { errMsg } from "../api/axios";
import Reveal from "./Reveal.jsx";

const NewsletterSection = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ type: "", text: "" });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();

    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setStatus({ type: "error", text: "Email không hợp lệ" });
      return;
    }

    setSending(true);
    setStatus({ type: "", text: "" });

    try {
      const { data } = await api.post("/subscribers", { email: cleanEmail });
      setStatus({ type: "ok", text: data.message });
      setEmail("");
    } catch (err) {
      setStatus({ type: "error", text: errMsg(err) });
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      aria-labelledby="newsletter-title"
      className="bg-[#f5efe7] px-4 py-14 text-center dark:bg-gray-900"
    >
      <Reveal>
        <h2
          id="newsletter-title"
          className="font-display text-3xl font-semibold text-[#4b3027] md:text-5xl dark:text-white"
        >
          Nhận công thức mới qua email
        </h2>

        <p className="mt-3 text-[#806b5e] dark:text-gray-300">
          Mỗi tuần một thực đơn gợi ý.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto mt-6 flex w-full max-w-xl flex-col justify-center gap-3 sm:flex-row"
        >
          <label htmlFor="newsletter-email" className="sr-only">
            Email của bạn
          </label>
          <input
            id="newsletter-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email của bạn"
            className="min-h-14 min-w-0 flex-1 rounded-full border border-[#e5d7c8] bg-[#fbf8f3] px-6 text-base text-[#4b3027] outline-none placeholder:text-[#8b7b70] focus:border-[#a63849] dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-400"
          />
          <button
            type="submit"
            disabled={sending}
            className="min-h-14 rounded-full bg-[#a63849] px-8 font-bold text-white transition hover:bg-[#922f3f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sending ? "Đang gửi..." : "Đăng ký"}
          </button>
        </form>

        <p
          role="status"
          aria-live="polite"
          className={`mt-3 min-h-6 text-sm ${
            status.type === "error" ? "text-red-600" : "text-green-700"
          }`}
        >
          {status.text}
        </p>
      </Reveal>
    </section>
  );
};

export default NewsletterSection;
