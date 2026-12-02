import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import FormField from "../components/FormField.jsx";
import GoogleLoginButton from "../components/GoogleLoginButton.jsx";
import { errMsg } from "../api/axios";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const goNext = () => navigate(location.state?.from || "/", { replace: true });
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Email không hợp lệ";
    if (!form.password) e.password = "Vui lòng nhập mật khẩu";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    try {
      await login(form.email, form.password);
      goNext();
    } catch (err) {
      setServerError(errMsg(err));
    }
  };

  return (
    <div className="mx-auto max-w-sm">
      <form onSubmit={handleSubmit} noValidate>
        <h1 className="mb-4 text-2xl font-bold">Đăng nhập</h1>
        <FormField
          label="Email"
          id="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <FormField
          label="Mật khẩu"
          id="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <div className="mb-3 text-right text-sm">
          <Link
            to="/forgot-password"
            className="text-[#a63849] transition-colors hover:text-[#922f3f]"
          >
            Quên mật khẩu?
          </Link>
        </div>
        {serverError && (
          <p className="mb-2 text-red-600" role="alert">
            {serverError}
          </p>
        )}
        <button
          type="submit"
          className="text-[#a63849] transition-colors hover:text-[#922f3f]"
        >
          Đăng nhập
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-sm text-gray-400">
        <span className="h-px flex-1 bg-gray-200 dark:bg-gray-700" /> hoặc{" "}
        <span className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
      </div>
      <GoogleLoginButton onSuccess={goNext} onError={setServerError} />

      <p className="mt-5 text-sm">
        Chưa có tài khoản?{" "}
        <Link
          to="/register"
          className="text-[#a63849] transition-colors hover:text-[#922f3f]"
        >
          Đăng ký
        </Link>
      </p>
    </div>
  );
};
export default Login;
