import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { clearAuthError, signInUser } from "./slices/authSlice";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
    dispatch(clearAuthError());
  }, [isAuthenticated, navigate, dispatch]);

  const handleLogin = (e) => {
    e.preventDefault();
    dispatch(signInUser({ email, password }));
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gradient-to-tr from-accent-pink-primary to-bg-dark">
      <div className="p-8 bg-[#fafafa] shadow-xl rounded-3xl w-full max-w-md ">
        <div className="flex items-center justify-center">
          <img src="/logo.png" className="w-30 h-30 mb-6" />
        </div>
        <h2 className="text-3xl font-bold mb-6 text-center bg-gradient-to-r from-accent-pink-primary to-bg-dark bg-clip-text text-transparent">
          Journal Login
        </h2>
        {error && (
          <p className="mb-4 text-red-500 text-sm bg-red-100 p-2 rounded">{error}</p>
        )}
        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label
              className="block text-text-dark text-sm font-bold mb-2"
              htmlFor="email"
            >
              Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="shadow appearance-none border rounded-xl w-full py-3 px-4 text-text-dark leading-tight focus:outline-none focus:shadow-outline"
              placeholder="iloveyou@email.com"
              required
            />
          </div>
          <div className="mb-6 relative">
            <label
              className="block text-text-dark text-sm font-bold mb-2"
              htmlFor="password"
            >
              Password
            </label>
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="shadow appearance-none border rounded-xl w-full py-3 px-4 text-text-dark mb-3 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="******************"
              required
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute inset-y-10.5 right-2 pr-3 cursor-pointer"
            >
              {showPassword ? <FaEye size={20} /> : <FaEyeSlash size={21} />}
            </button>
          </div>
          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={loading}
              className="cursor-pointer font-bold hover:scale-105 transition duration-150 text-text-dark px-4 py-2 rounded-full hover:shadow-lg bg-[#a2d2ff] hover:text-text-dark active:scale-95 flex items-center border border-border hover:shadow-md hover:bg-[#86c5ff]"
            >
              {loading ? "Logging In..." : "Unlock Journal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
