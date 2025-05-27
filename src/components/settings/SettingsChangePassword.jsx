import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useState } from "react";

function SettingsChangePassword({
  handleChangePassword,
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmNewPassword,
  setConfirmNewPassword,
  loading,
}) {
  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <>
      <h3 className="text-2xl font-semibold mb-5 text-gray-700">Change Password</h3>
      <form onSubmit={handleChangePassword} className="space-y-5 relative">
        <button
          type="button"
          onClick={togglePasswordVisibility}
          className="absolute -right-2 pr-3 cursor-pointer"
        >
          {showPassword ? <FaEye size={20} /> : <FaEyeSlash size={21} />}
        </button>
        <div>
          <label
            htmlFor="current-password"
            className="block text-base font-medium text-gray-700 mb-2"
          >
            Current Password
          </label>
          <input
            type={showPassword ? "text" : "password"}
            id="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-red-300 transition duration-150 ease-in-out text-lg"
            disabled={loading}
          />
        </div>

        <div>
          <label
            htmlFor="new-password"
            className="block text-base font-medium text-gray-700 mb-2"
          >
            New Password
          </label>
          <input
            type={showPassword ? "text" : "password"}
            id="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-red-300 transition duration-150 ease-in-out text-lg"
            required
            disabled={loading}
          />
        </div>
        <div>
          <label
            htmlFor="confirm-new-password"
            className="block text-base font-medium text-gray-700 mb-2"
          >
            Confirm New Password
          </label>
          <input
            type={showPassword ? "text" : "password"}
            id="confirm-new-password"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-red-300 transition duration-150 ease-in-out text-lg"
            required
            disabled={loading}
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="hover:bg-accent-pink-hover cursor-pointer hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300
                          active:scale-95 transition duration-150 text-text-dark px-3 py-1 rounded-full border-border-pink hover:shadow-md
                          bg-accent-pink-primary hover:text-text-dark flex items-center border disabled:opacity-60 disabled:cursor-not-allowed ease-in-out text-lg font-semibold shadow-md"
            disabled={loading}
          >
            {loading ? "Changing..." : "Change Password"}
          </button>
        </div>
      </form>
    </>
  );
}

export default SettingsChangePassword;
