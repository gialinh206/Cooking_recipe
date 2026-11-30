import { GoogleLogin } from '@react-oauth/google';

const GoogleButton = ({ onCredential, onError }) => {
  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) return null;

  const handleSuccess = ({ credential }) => {
    if (credential) {
      onCredential(credential);
    } else {
      onError?.(new Error('Không nhận được mã xác thực Google'));
    }
  };

  return (
    <div className="mt-6">
      <p className="mb-3 text-center text-sm text-gray-500">hoặc</p>
      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={() => onError?.(new Error('Đăng nhập Google thất bại'))}
        />
      </div>
    </div>
  );
};

export default GoogleButton;
