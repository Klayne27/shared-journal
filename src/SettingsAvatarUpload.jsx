// src/components/settings/SettingsAvatarUpload.js (New File)
import { useState, useEffect, useCallback } from "react";

import toast from "react-hot-toast";
import { useSelector, useDispatch } from "react-redux";

import { useUpdateProfileAvatarMutation } from "./api/journalApi";
import { supabase } from "./api/supabase";
import { setUser } from "./slices/authSlice";


const SettingsAvatarUpload = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [avatarUrl, setAvatarUrl] = useState(user?.profile?.avatar_url || null);
  const [uploading, setUploading] = useState(false);

  const [updateAvatarMutation] = useUpdateProfileAvatarMutation();

  // Update local state if user's avatar_url changes from Redux
  useEffect(() => {
    setAvatarUrl(user?.profile?.avatar_url || null);
  }, [user?.profile?.avatar_url]);

  // Helper function to extract file path from URL
  const getFilePathFromUrl = useCallback((url) => {
    if (!url) return null;
    try {
      const urlObject = new URL(url);
      // Supabase public URL format: .../storage/v1/object/public/<bucket_name>/<path_in_bucket>
      // We need the <path_in_bucket> part.
      // Assuming bucket name is 'avatars' and path is 'user_id/filename.ext'
      const pathSegments = urlObject.pathname.split("/");
      // The last part is filename, second to last is user_id folder
      if (pathSegments.length >= 2) {
        const fileName = pathSegments[pathSegments.length - 1];
        const userFolder = pathSegments[pathSegments.length - 2];
        return `${userFolder}/${fileName}`; // Returns 'user_id/filename.ext'
      }
      return null;
    } catch (e) {
      console.error("Failed to parse avatar URL:", url, e);
      return null;
    }
  }, []);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      // 2MB limit
      toast.error("Avatar image must be less than 2MB.");
      return;
    }

    setUploading(true);
    toast.loading("Uploading avatar...");

    try {
      const oldAvatarPath = getFilePathFromUrl(user.profile?.avatar_url);

      const fileExt = file.name.split(".").pop();
      // NEW: Use a timestamp in the filename for uniqueness
      const fileName = `avatar_${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`; // Store in user-specific folder in 'avatars' bucket

      // 1. Upload new file to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: true, // This will ensure overwriting if the exact filename is used (though now it's unique)
        });

      if (uploadError) {
        throw uploadError;
      }

      // 2. Get the public URL of the newly uploaded file
      const { data: publicUrlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(uploadData.path);

      const newAvatarUrl = publicUrlData.publicUrl;

      // 3. Update user's profile in the database via RTK Query
      const updatedProfile = await updateAvatarMutation({
        userId: user.id,
        avatar_url: newAvatarUrl,
      }).unwrap();

      // 4. Update Redux state with the new avatar_url
      const updatedUser = {
        ...user,
        profile: {
          ...user.profile,
          avatar_url: updatedProfile.avatar_url,
        },
      };
      dispatch(setUser(updatedUser));

      setAvatarUrl(newAvatarUrl); // Update local state for immediate preview
      toast.dismiss();
      toast.success("Avatar updated successfully!");

      // 5. Optional: Delete the old avatar file from storage
      if (oldAvatarPath && oldAvatarPath !== filePath) {
        // Ensure it's not the same file or already null
        const { error: deleteOldError } = await supabase.storage
          .from("avatars")
          .remove([oldAvatarPath]);

        if (deleteOldError) {
          console.warn("Could not delete old avatar file:", deleteOldError.message);
          // Don't throw, as the main upload succeeded
        }
      }
    } catch (error) {
      toast.dismiss();
      console.error("Error uploading avatar:", error);
      toast.error(`Failed to update avatar: ${error.message || "Unknown error"}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAvatar = async () => {
    if (!user || !user.profile?.avatar_url) return;

    setUploading(true);
    toast.loading("Removing avatar...");

    try {
      const filePathToDelete = getFilePathFromUrl(user.profile.avatar_url);

      if (filePathToDelete) {
        const { error: deleteError } = await supabase.storage
          .from("avatars")
          .remove([filePathToDelete]);

        if (deleteError) {
          throw deleteError;
        }
      }

      // Update user's profile in the database by setting avatar_url to null
      const updatedProfile = await updateAvatarMutation({
        userId: user.id,
        avatar_url: null,
      }).unwrap();

      // Update Redux state
      const updatedUser = {
        ...user,
        profile: {
          ...user.profile,
          avatar_url: updatedProfile.avatar_url,
        },
      };
      dispatch(setUser(updatedUser));

      setAvatarUrl(null); // Update local state
      toast.dismiss();
      toast.success("Avatar removed successfully!");
    } catch (error) {
      toast.dismiss();
      console.error("Error removing avatar:", error);
      toast.error(`Failed to remove avatar: ${error.message || "Unknown error"}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg shadow-inner">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">Profile Picture</h2>
      <div className="mb-4">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Avatar"
            className="w-32 h-32 rounded-full object-cover border-4 border-accent-blue-hover shadow-lg"
          />
        ) : (
          <div className="w-32 h-32 rounded-full bg-gray-300 flex items-center justify-center text-gray-500 text-6xl font-bold border-4 border-gray-400">
            {user?.profile?.username ? user.profile.username[0].toUpperCase() : "?"}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2 w-full max-w-xs">
        <label
          htmlFor="avatar-upload"
          className="cursor-pointer bg-accent-pink-primary hover:bg-accent-pink-dark text-white font-bold py-2 px-4 rounded-full shadow-md text-center transition duration-200 hover:scale-105 active:scale-95"
        >
          {uploading ? "Uploading..." : "Choose Picture"}
          <input
            type="file"
            id="avatar-upload"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
        {avatarUrl && (
          <button
            onClick={handleDeleteAvatar}
            disabled={uploading}
            className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-full shadow-md transition duration-200 cursor-pointer hover:scale-105 active:scale-95"
          >
            {uploading ? "Removing..." : "Remove Picture"}
          </button>
        )}
      </div>
    </div>
  );
};

export default SettingsAvatarUpload;