import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { errMsg } from "../api/axios";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SCRIPT_SRC = "https://accounts.google.com/gsi/client";

// Nạp thư viện Google Identity Services đúng một lần
const loadScript = () =>
  new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const existing = document.querySelector(`script[src="${SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", resolve);
      existing.addEventListener("error", reject);
      return undefined;
    }
    const s = document.createElement("script");
    s.src = SCRIPT_SRC;
    s.async = true;
    s.defer = true;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
    return undefined;
  });

const GoogleLoginButton = ({ onSuccess, onError }) => {
  const { loginWithGoogle } = useAuth();
  const boxRef = useRef(null);
  const callbacks = useRef({ onSuccess, onError }); // giữ callback mới nhất mà không khởi tạo lại nút
  callbacks.current = { onSuccess, onError };
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!CLIENT_ID) return undefined;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !boxRef.current) return;
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: async ({ credential }) => {
            try {
              await loginWithGoogle(credential);
              callbacks.current.onSuccess?.();
            } catch (err) {
              callbacks.current.onError?.(errMsg(err));
            }
          },
        });
        window.google.accounts.id.renderButton(boxRef.current, {
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "continue_with",
          locale: "vi",
          width: 300,
        });
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [loginWithGoogle]);

  if (!CLIENT_ID) {
    return (
      <p className="text-center text-xs text-gray-400">
        Đăng nhập Google chưa được cấu hình (thiếu VITE_GOOGLE_CLIENT_ID).
      </p>
    );
  }
  if (failed) {
    return (
      <p className="text-center text-xs text-red-600" role="alert">
        Không tải được nút đăng nhập Google. Kiểm tra mạng rồi tải lại trang.
      </p>
    );
  }
  return <div ref={boxRef} className="flex justify-center" />;
};
export default GoogleLoginButton;
