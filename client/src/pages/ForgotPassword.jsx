import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import FormField from "../components/FormField.jsx";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Email không hợp lệ");
    setError("");
    setSending(true);
    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      setMessage(data.message);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-2 text-2xl font-bold">Quên mật khẩu</h1>
      <p className="mb-4 text-sm text-gray-500">
        Nhập email đã đăng ký, chúng tôi sẽ gửi liên kết để đặt lại mật khẩu.
      </p>
      {message ? (
        <p className="rounded bg-green-50 p-3 text-green-800" role="status">
          {message}
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <FormField
            label="Email"
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          <button type="submit" className="btn w-full" disabled={sending}>
            {sending ? "Đang gửi..." : "Gửi liên kết đặt lại"}
          </button>
        </form>
      )}
      <p className="mt-5 text-sm">
        <Link to="/login" className="text-orange-600">
          ← Quay lại đăng nhập
        </Link>
      </p>
    </div>
  );
};
export default ForgotPassword;
