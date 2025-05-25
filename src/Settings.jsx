import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { supabase } from "./api/supabase";
import { setUser } from "./slices/authSlice";
import { useUpdateProfileUsernameMutation } from "./api/journalApi";

function Settings() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [updateUsernameMutation, { isLoading: isUpdatingUsername }] =
    useUpdateProfileUsernameMutation();

  const [username, setUsername] = useState(user?.profile?.username || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false); // For password change

  const displayMessage = (msg, type) => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 5000);
  };

  const handleUpdateUsername = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("");

    if (!username) {
      displayMessage("Username cannot be empty.", "error");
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

      displayMessage("Username updated successfully!", "success");
    } catch (error) {
      console.error("Error updating username:", error);
      displayMessage(
        `Failed to update username: ${error.message || "Unknown error"}`,
        "error"
      );
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setMessageType("");

    if (newPassword.length < 6) {
      displayMessage("New password must be at least 6 characters long.", "error");
      setLoading(false);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      displayMessage("New passwords do not match.", "error");
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });

      if (error) throw error;

      displayMessage("Password updated successfully!", "success");
      setNewPassword("");
      setConfirmNewPassword("");
      setCurrentPassword("");
    } catch (error) {
      console.error("Error changing password:", error);
      displayMessage(
        `Failed to change password: ${error.message || "Unknown error"}`,
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className=" p-8 w-[70vh] mx-auto bg-pink-100 rounded-xl shadow-md mt-3">
      {/* <h1 className="absolute text-5xl font-extrabold left-100">Settings</h1> */}
      {message && (
        <div
          className={`p-4 rounded-xl mb-6 text-lg font-medium text-center
          ${
            messageType === "success"
              ? "bg-green-200 text-green-800 border border-green-300"
              : "bg-red-200 text-red-800 border border-red-300"
          }`}
        >
          {message}
        </div>
      )}
      <section className="mb-10 p-6 bg-white rounded-lg shadow-inner">
        <h3 className="text-2xl font-semibold mb-5 text-text-dark">Update Profile</h3>
        <form onSubmit={handleUpdateUsername} className="space-y-5">
          <div>
            <label
              htmlFor="username"
              className="block text-base font-medium text-text-dark mb-2"
            >
              Username
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition duration-150 ease-in-out text-lg"
              required
              disabled={isUpdatingUsername}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="cursor-pointer hover:scale-105 hover:bg-[#86c5ff]
              active:scale-95 transition duration-150 text-text-dark px-3 py-1 rounded-full
            bg-[#a2d2ff] hover:text-text-dark flex items-center border disabled:opacity-60 disabled:cursor-not-allowed ease-in-out text-lg font-semibold shadow-md"
              disabled={isUpdatingUsername}
            >
              {isUpdatingUsername ? "Updating..." : "Update Username"}
            </button>
          </div>
        </form>
      </section>
      <section className="p-6 bg-white rounded-lg shadow-inner">
        <h3 className="text-2xl font-semibold mb-5 text-text-dark">Change Password</h3>
        <form onSubmit={handleChangePassword} className="space-y-5">
          <div>
            <label
              htmlFor="current-password"
              className="block text-base font-medium text-text-dark mb-2"
            >
              Current Password
            </label>
            <input
              type="password"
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
              className="block text-base font-medium text-text-dark mb-2"
            >
              New Password
            </label>
            <input
              type="password"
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
              className="block text-base font-medium text-text-dark mb-2"
            >
              Confirm New Password
            </label>
            <input
              type="password"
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
              className="hover:bg-accent-pink-hover cursor-pointer hover:scale-105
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
