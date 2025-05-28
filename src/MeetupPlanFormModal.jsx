import { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { IoCloseCircle } from "react-icons/io5";
import { FaSave, FaCamera } from "react-icons/fa";
import {
  useAddMeetupPlanMutation,
  useUpdateMeetupPlanMutation,
  useUploadMeetupImageMutation,
} from "./api/journalApi";
import { v4 as uuidv4 } from "uuid";

function MeetupPlanFormModal({ isOpen, onClose, initialPlanData }) {
  const { user } = useSelector((state) => state.auth);
  const fileInputRef = useRef(null);
  const modalContentRef = useRef(null);

  const [addMeetupPlan, { isLoading: isAdding }] = useAddMeetupPlanMutation();
  const [updateMeetupPlan, { isLoading: isUpdating }] = useUpdateMeetupPlanMutation();
  const [uploadMeetupImage, { isLoading: isUploadingImage }] =
    useUploadMeetupImageMutation();

  const [localPlan, setLocalPlan] = useState({
    title: "",
    where_we_go: "",
    what_we_do: "",
    what_we_eat: "",
    things_to_see: "",
    notes: "",
    dream_date: "",
    mood_vibe: "",
    image_url: null,
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const isEditMode = !!initialPlanData?.id;
  const isLoading = isAdding || isUpdating || isUploadingImage;

  useEffect(() => {
    if (isOpen) {
      if (initialPlanData) {
        setLocalPlan({
          title: initialPlanData.title || "",
          where_we_go: initialPlanData.where_we_go || "",
          what_we_do: initialPlanData.what_we_do || "",
          what_we_eat: initialPlanData.what_we_eat || "",
          things_to_see: initialPlanData.things_to_see || "",
          notes: initialPlanData.notes || "",
          dream_date: initialPlanData.dream_date || "",
          mood_vibe: initialPlanData.mood_vibe || "",
          image_url: initialPlanData.image_url || null,
        });
        setImagePreview(initialPlanData.image_url || null);
        setImageFile(null);
      } else {
        setLocalPlan({
          title: "Our Dream Plan",
          where_we_go: "",
          what_we_do: "",
          what_we_eat: "",
          things_to_see: "",
          notes: "",
          dream_date: "",
          mood_vibe: "",
          image_url: null,
        });
        setImagePreview(null);
        setImageFile(null);
      }
    }
  }, [isOpen, initialPlanData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLocalPlan((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const MAX_FILE_SIZE_MB = 5;
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        toast.error(`Image size must be less than ${MAX_FILE_SIZE_MB}MB.`);
        setImageFile(null);
        setImagePreview(null);
        e.target.value = null;
        return;
      }
      if (!file.type.startsWith("image/")) {
        toast.error("Only image files are allowed.");
        setImageFile(null);
        setImagePreview(null);
        e.target.value = null;
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImageFile(null);
      setImagePreview(null);
      setLocalPlan((prev) => ({ ...prev, image_url: null }));
    }
  };

  const handleClearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setLocalPlan((prev) => ({ ...prev, image_url: null }));
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  };

  const handleSave = async () => {
    if (!user?.id || !user?.email) {
      toast.error("You must be logged in to save a plan.");
      return;
    }
    if (!localPlan.title.trim()) {
      toast.error("Plan title cannot be empty.");
      return;
    }

    let finalImageUrl = localPlan.image_url;

    if (imageFile) {
      toast.loading("Uploading image...", { id: "uploadMeetupImage" });
      try {
        const { publicUrl } = await uploadMeetupImage({
          file: imageFile,
          planId: isEditMode ? initialPlanData.id : uuidv4(),
        }).unwrap();
        finalImageUrl = publicUrl;
        toast.success("Image uploaded!", { id: "uploadMeetupImage" });
      } catch (uploadError) {
        console.error("Meetup image upload failed:", uploadError);
        toast.error(`Image upload failed: ${uploadError.message || "Unknown error"}`, {
          id: "uploadMeetupImage",
        });
        return;
      }
    } else if (localPlan.image_url === null && imagePreview === null) {
      finalImageUrl = null;
    }

    try {
      if (isEditMode) {
        await updateMeetupPlan({
          planId: initialPlanData.id,
          planData: { ...localPlan, image_url: finalImageUrl },
        }).unwrap();
      } else {
        await addMeetupPlan({
          planData: { ...localPlan, image_url: finalImageUrl },
          userId: user.id,
          authorName: user.profile?.username,
        }).unwrap();
      }
      toast.success(isEditMode ? "Plan updated!" : "Plan added!", { id: "savePlan" });
      onClose();
    } catch (error) {
      console.error("Failed to save plan:", error);
      toast.error(`Failed to save plan: ${error.message || "Unknown error"}`);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isOpen &&
        modalContentRef.current &&
        !modalContentRef.current.contains(event.target)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sections = [
    { key: "where_we_go", label: "Where We'll Go" },
    { key: "what_we_do", label: "What We'll Do" },
    { key: "what_we_eat", label: "What We'll Eat" },
    { key: "things_to_see", label: "Things to See" },
    { key: "mood_vibe", label: "Mood/Vibe (e.g., Cozy, Adventurous)" },
    { key: "notes", label: "Additional Notes" },
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 flex bg-black/70 items-center justify-center z-50 p-4"
    >
      <div
        ref={modalContentRef}
        onClick={(e) => e.stopPropagation()}
        className="bg-pink-100 rounded-xl shadow-2xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto relative p-8"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-3xl cursor-pointer z-10 text-text-dark hover:text-text-muted hover:scale-110 duration-200"
          aria-label="Close modal"
        >
          <IoCloseCircle className="w-8 h-8" />
        </button>

        <h2 className="text-3xl font-bold mb-6 text-center text-text-dark">
          {isEditMode ? "Edit Dream Plan" : "Create New Dream Plan"}
        </h2>

        <div className="mb-8 p-6 bg-white rounded-xl shadow-inner">
          <div className="mb-6">
            <label
              htmlFor="title"
              className="block text-text-dark text-xl font-bold mb-2"
            >
              Plan Title:
            </label>
            <input
              id="title"
              name="title"
              value={localPlan.title}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border-2 border-border bg-bg-input text-text-dark focus:border-accent-pink-primary focus:outline-none"
              placeholder="e.g., Romantic Beach Getaway"
              disabled={isLoading}
            />
          </div>

          <div className="mb-6">
            <label
              htmlFor="dream_date"
              className="block text-text-dark text-xl font-bold mb-2"
            >
              Dream Date:
            </label>
            <input
              type="date"
              id="dream_date"
              name="dream_date"
              value={localPlan.dream_date || ""}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border-2 border-border bg-bg-input text-text-dark focus:border-accent-pink-primary focus:outline-none"
              disabled={isLoading}
              required
            />
          </div>

          <div className="mb-6 p-4 border-2 border-border rounded-xl bg-bg-input flex flex-col items-center">
            <label
              htmlFor="meetup-image-upload"
              className="text-text-dark text-xl font-bold mb-3 cursor-pointer"
            >
              Cover Image (Optional)
            </label>
            <input
              type="file"
              id="meetup-image-upload"
              accept="image/*"
              onChange={handleImageFileChange}
              disabled={isLoading}
              ref={fileInputRef}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current.click()}
              disabled={isLoading}
              className="flex items-center hover:scale-105 transition duration-150 active:scale-95 gap-2 px-4 py-2 bg-blue-600 text-white rounded-md cursor-pointer hover:bg-blue-700  disabled:opacity-50 disabled:cursor-not-allowed mb-4"
            >
              <FaCamera /> {imagePreview ? "Change Image" : "Upload Image"}
            </button>

            {imagePreview && (
              <div className="relative w-64 h-48 border border-border rounded-xl overflow-hidden flex items-center justify-center">
                <img
                  src={imagePreview}
                  alt="Meetup Cover Preview"
                  className="max-w-full max-h-full object-contain"
                />
                <button
                  onClick={handleClearImage}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 text-sm hover:bg-red-600 transition-colors"
                  aria-label="Clear image"
                >
                  <IoCloseCircle size={20} />
                </button>
              </div>
            )}
          </div>

          {sections.map((section) => (
            <div key={section.key} className="mb-6">
              <label
                htmlFor={section.key}
                className="block text-text-dark text-xl  font-bold mb-2"
              >
                {section.label}:
              </label>
              <textarea
                id={section.key}
                name={section.key}
                value={localPlan[section.key] || ""}
                onChange={handleChange}
                className="resize-none w-full p-3 h-24 rounded-xl border-2 border-border bg-bg-input text-text-dark focus:border-accent-pink-primary focus:outline-none"
                placeholder={`Describe your dream for ${section.label.toLowerCase()}...`}
                maxLength={120}
                disabled={isLoading}
              ></textarea>
            </div>
          ))}
        </div>

        <div className="text-center">
          <button
            onClick={handleSave}
            disabled={isLoading}
            className="px-6 py-3 mx-auto hover:scale-105 duration-150 active:scale-95 hover:shadow-xl border border-border-pink rounded-full flex items-center gap-3 text-lg font-bold cursor-pointer hover:bg-accent-pink-hover bg-accent-pink-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaSave size={20} />
            {isLoading ? "Saving..." : isEditMode ? "Update Plan" : "Create Plan"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default MeetupPlanFormModal;
