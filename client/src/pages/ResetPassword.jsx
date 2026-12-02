import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errMsg } from "../api/axios";
import FormField from "../components/FormField.jsx";

const ResetPassword = () => {
  const { token } = useParams();
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (form.password.length < 6) e.password = "Mật khẩu tối thiểu 6 ký tự";
    if (form.confirm !== form.password)
      e.confirm = "Mật khẩu nhập lại không khớp";
    setErrors(e);
    if (Object.keys(e).length) return;
    try {
      await api.post("/auth/reset-password", {
        token,
        password: form.password,
      });
      setDone(true);
    } catch (err) {
      setServerError(errMsg(err));
    }
  };

  if (done) {
    return (
      <div className="mx-auto max-w-sm">
        <p className="rounded bg-green-50 p-3 text-green-800" role="status">
          Đổi mật khẩu thành công.
        </p>
        <Link to="/login" className="btn mt-4 inline-block">
          Đăng nhập
        </Link>
      </div>
    );
  }
  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm" noValidate>
      <h1 className="mb-4 text-2xl font-bold">Đặt lại mật khẩu</h1>
      <FormField
        label="Mật khẩu mới"
        id="password"
        type="password"
        value={form.password}
        onChange={handleChange}
        error={errors.password}
      />
      <FormField
        label="Nhập lại mật khẩu mới"
        id="confirm"
        type="password"
        value={form.confirm}
        onChange={handleChange}
        error={errors.confirm}
      />
      {serverError && (
        <p className="mb-2 text-red-600" role="alert">
          {serverError}{" "}
          <Link to="/forgot-password" className="underline">
            Gửi lại liên kết
          </Link>
        </p>
      )}
      <button type="submit" className="btn w-full">
        Đổi mật khẩu
      </button>
    </form>
  );
};
export default ResetPassword;
