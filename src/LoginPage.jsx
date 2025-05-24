import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { clearAuthError, signInUser } from "./slices/authSlice";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  return (
    <div className="flex items-center justify-center h-screen bg-stone-700">
      <div className="p-8 bg-white shadow-xl rounded-lg w-full max-w-md ">
        <h2 className="text-3xl font-bold mb-6 text-center text-blue-600">
          Journal Login
        </h2>
        {error && (
          <p className="mb-4 text-red-500 text-sm bg-red-100 p-2 rounded">{error}</p>
        )}
        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
              Your Name (Email)
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="shadow appearance-none border rounded-xl w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="mb-6">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="password"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="shadow appearance-none border rounded-xl w-full py-3 px-4 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
              placeholder="******************"
              required
            />
          </div>
          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-500 hover:bg-blue-700  font-bold py-2 px-4 rounded-full focus:outline-none focus:shadow-outline disabled:opacity-50 cursor-pointer"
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
