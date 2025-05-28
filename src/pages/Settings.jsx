import SettingsChangePassword from "../components/settings/SettingsChangePassword";
import SettingsChangeName from "../components/settings/SettingsChangeName";
import toast from "react-hot-toast";
import { useUpdateProfileUsernameMutation } from "../api/journalApi";
import { useSelector, useDispatch } from "react-redux";
import { useState, useEffect } from "react";
import { supabase } from "../api/supabase";
import { setUser } from "../slices/authSlice";
import SettingsAvatarUpload from "../SettingsAvatarUpload";

function Settings() {
  const { user } = useSelector((state) => state.auth);

  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [username, setUsername] = useState("");

  const [updateUsernameMutation, { isLoading: isUpdatingUsername }] =
    useUpdateProfileUsernameMutation();

  useEffect(() => {
    if (user && user.profile?.username) {
      setUsername(user.profile.username);
    }
  }, [user]);

  const handleUpdateUsername = async (e) => {
    e.preventDefault();

    if (!username) {
      toast.error("Username cannot be empty.");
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

      toast.success("Username updated successfully!");
    } catch (error) {
      console.error("Error updating username:", error);
      toast.error(`Failed to update username: ${error.message || "Unknown error"}`);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters long.");
      setLoading(false);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error("New passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });

      if (error) throw error;

      toast.success("Password updated successfully!");
      setNewPassword("");
      setConfirmNewPassword("");
      setCurrentPassword("");
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error(`Failed to change password: ${error.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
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
    <div className="p-8 w-[70vh] mx-auto bg-pink-100 rounded-xl shadow-md mt-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Profile Settings</h2>
      <section className="mb-6 p-6 bg-white rounded-xl shadow-inner">
        <SettingsAvatarUpload /> {/* NEW: Add Avatar Upload Component */}
      </section>
      <section className="mb-10 p-6 bg-white rounded-xl shadow-inner">
        <SettingsChangeName
          handleUpdateUsername={handleUpdateUsername}
          isUpdatingUsername={isUpdatingUsername}
          username={username}
          setUsername={setUsername}
        />
      </section>
      <section className="p-6 bg-white rounded-xl shadow-inner">
        <SettingsChangePassword
          handleChangePassword={handleChangePassword}
          currentPassword={currentPassword}
          setCurrentPassword={setCurrentPassword}
          newPassword={newPassword}
          setNewPassword={setNewPassword}
          confirmNewPassword={confirmNewPassword}
          setConfirmNewPassword={setConfirmNewPassword}
          loading={loading}
        />
      </section>
    </div>
  );
}

export default Settings;
