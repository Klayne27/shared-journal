import { useState, useEffect } from "react"; // Import useEffect
import { useSelector, useDispatch } from "react-redux";
import { supabase } from "./api/supabase";
import { setUser } from "./slices/authSlice";
import { useUpdateProfileUsernameMutation } from "./api/journalApi";
import toast from "react-hot-toast"; // Import react-hot-toast
import { FaEye, FaEyeSlash } from "react-icons/fa";

function Settings() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [updateUsernameMutation, { isLoading: isUpdatingUsername }] =
    useUpdateProfileUsernameMutation();

  const [username, setUsername] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  // No longer need message, messageType, or displayMessage
  // const [message, setMessage] = useState("");
  // const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false); // Still for password change

  // Initialize username from user profile when component mounts or user changes
  useEffect(() => {
    if (user && user.profile?.username) {
      setUsername(user.profile.username);
    }
  }, [user]);

  const handleUpdateUsername = async (e) => {
    e.preventDefault();
    // Remove setMessage and setMessageType

    if (!username) {
      toast.error("Username cannot be empty."); // Use toast.error
      return;
    }

    try {
      const updatedProfile = await updateUsernameMutation({
        userId: user.id,
        username: username,
      }).unwrap();

      const updatedUser = {
        ...user,
        profile: {
          ...user.profile,
          username: updatedProfile.username,
        },
      };
      dispatch(setUser(updatedUser));

      toast.success("Username updated successfully!"); // Use toast.success
    } catch (error) {
      console.error("Error updating username:", error);
      toast.error(`Failed to update username: ${error.message || "Unknown error"}`); // Use toast.error
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Remove setMessage and setMessageType

    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters long."); // Use toast.error
      setLoading(false);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error("New passwords do not match."); // Use toast.error
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });

      if (error) throw error;

      toast.success("Password updated successfully!"); // Use toast.success
      setNewPassword("");
      setConfirmNewPassword("");
      setCurrentPassword("");
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error(`Failed to change password: ${error.message || "Unknown error"}`); // Use toast.error
    } finally {
      setLoading(false);
    }
  };

  const [showPassword, setShowPassword] = useState(false);
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  if (!user) {
    return (
      <div className="settings-page p-8 flex items-center justify-center min-h-screen-minus-header">
        <div className="bg-white p-8 rounded-xl shadow-xl text-center">
          <p className="text-gray-600 text-lg">Please log in to access your settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className=" p-8 w-[70vh] mx-auto bg-pink-100 rounded-xl shadow-md mt-6">
      <section className="mb-10 p-6 bg-white rounded-xl shadow-inner">
        <h3 className="text-2xl font-semibold mb-5 text-gray-700">Change Username</h3>
        <form onSubmit={handleUpdateUsername} className="space-y-5">
          <div>
            <label
              htmlFor="username"
              className="block text-base font-medium text-gray-700 mb-2"
            >
              Username
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Who will you be today?"
              className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition duration-150 ease-in-out text-lg"
              required
              disabled={isUpdatingUsername}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="cursor-pointer hover:scale-105 hover:bg-[#86c5ff] focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-red-300
              active:scale-95 transition duration-150 text-text-dark px-3 py-1 rounded-full
            bg-[#a2d2ff] hover:text-text-dark flex items-center border disabled:opacity-60 disabled:cursor-not-allowed ease-in-out text-lg font-semibold shadow-md"
              disabled={isUpdatingUsername}
            >
              {isUpdatingUsername ? "Updating..." : "Update Username"}
            </button>
          </div>
        </form>
      </section>
      <section className="p-6 bg-white rounded-xl shadow-inner">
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
              active:scale-95 transition duration-150 text-text-dark px-3 py-1 rounded-full
            bg-accent-pink-primary hover:text-text-dark flex items-center border disabled:opacity-60 disabled:cursor-not-allowed ease-in-out text-lg font-semibold shadow-md"
              disabled={loading}
            >
              {loading ? "Changing..." : "Change Password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default Settings;
