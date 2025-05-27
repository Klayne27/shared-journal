import EmojiPicker from "emoji-picker-react";
import toast from "react-hot-toast";
import { useAddJournalEntryMutation } from "../../api/journalApi";
import { IoChatbubbleSharp } from "react-icons/io5";
import { useRef, useState } from "react";
import { IoIosCloseCircle} from "react-icons/io";
import { useSelector } from "react-redux";
import { useForm } from "../../contexts/FormProvider";
import { RiImageAddFill } from "react-icons/ri";

function JournalEntryForm() {
  const { onFormOpen, content, setContent, title, setTitle } = useForm(); // Changed onFormOpen to onFormOpen for clarity here
  const { user } = useSelector((state) => state.auth);

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeInputRef, setActiveInputRef] = useState(null);

  // NEW: State for image file and preview
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  const fileInputRef = useRef(null);
  const contentTextAreaRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const titleInputRef = useRef(null);
  const formRef = useRef(null); // This seems to be the form itself, not its container

  // Destructure isLoading from the mutation hook to disable buttons during async operations
  const [addJournalEntry, { isLoading }] = useAddJournalEntryMutation();

  const handleCustomButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // NEW: Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Optional: Add file size and type validation
      const MAX_FILE_SIZE_MB = 5;
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        toast.error(`Image size must be less than ${MAX_FILE_SIZE_MB}MB.`);
        setImageFile(null);
        setImagePreview(null);
        e.target.value = null; // Clear the file input
        return;
      }
      if (!file.type.startsWith("image/")) {
        toast.error("Only image files are allowed.");
        setImageFile(null);
        setImagePreview(null);
        e.target.value = null; // Clear the file input
        return;
      }

      setImageFile(file);
      setImagePreview(URL.createObjectURL(file)); // Create a URL for preview
    } else {
      setImageFile(null);
      setImagePreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user?.id) {
      toast.error("You must be logged in to add an entry.");
      return;
    }

    if (!title.trim() || !content.trim()) {
      toast.error("Title and content cannot be empty.");
      return;
    }

    let uploadedImageUrl = null;
    if (imageFile) {
      toast.loading("Uploading image...", { id: "uploadingImage" });
      try {
        const { publicUrl } = await addJournalEntry({
          type: "uploadImage",
          file: imageFile,
          user_id: user.id,
          user_email: user.email
        }).unwrap(); // Use .unwrap() to propagate errors
        uploadedImageUrl = publicUrl;
        toast.success("Image uploaded!", { id: "uploadingImage" });
      } catch (uploadError) {
        console.error("Image upload failed:", uploadError);
        toast.error(`Image upload failed: ${uploadError.message || "Unknown error"}`, {
          id: "uploadingImage",
        });
        return; // Stop submission if image upload fails
      }
    }

    toast.loading("Adding journal entry...", { id: "addEntry" });
    try {
      await addJournalEntry({
        type: "addEntry",
        entryData: {
          title,
          content,
          user_id: user.id, // Ensure this matches your DB column name (user_id, not userId)
          user_email: user.email,
          image_url: uploadedImageUrl, // Pass the uploaded image URL
        },
      }).unwrap();

      toast.success("Entry successfully added!", { id: "addEntry" });
      setTitle("");
      setContent("");
      setImageFile(null); // Clear file state
      setImagePreview(null); // Clear preview
      onFormOpen(); // Close the form after successful submission
    } catch (error) {
      console.error("Failed to add entry:", error);
      toast.error(`Failed to add entry: ${error.message || "Unknown error"}`);
    }
  };

  const handleTextAreaKeyDown = (e) => {
    if (!title || !content) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleEmojiButtonClick = () => {
    setShowEmojiPicker((prev) => !prev);

    if (activeInputRef && activeInputRef.current) {
      activeInputRef.current.focus();
    } else if (titleInputRef.current) {
      titleInputRef.current.focus();
    }
  };

  const onEmojiClick = (emojiData) => {
    const emoji = emojiData.emoji;
    if (activeInputRef && activeInputRef.current) {
      const input = activeInputRef.current;
      const { selectionStart, selectionEnd } = input;

      const currentValue = input.value;
      const newValue =
        currentValue.substring(0, selectionStart) +
        emoji +
        currentValue.substring(selectionEnd);

      if (input === titleInputRef.current) {
        setTitle(newValue);
      } else if (input === contentTextAreaRef.current) {
        setContent(newValue);
      }

      setTimeout(() => {
        input.focus();
        input.setSelectionRange(
          selectionStart + emoji.length,
          selectionStart + emoji.length
        );
      }, 0);
    }
    setShowEmojiPicker(false);
  };

  return (
    <div className="flex justify-center relative bg-bg-tertiary rounded-xl border-border-color">
      <form
        className="border border-border rounded-xl w-full flex flex-col relative overflow-visible"
        ref={formRef}
        onSubmit={handleSubmit}
      >
        <IoIosCloseCircle
          className="absolute left-4 top-4 h-8 w-8 cursor-pointer text-text-dark hover:text-text-muted hover:scale-110 duration-200"
          onClick={onFormOpen} // Changed to onFormOpen
        />
        <input
          placeholder="Title"
          className="focus:outline-none text-2xl ml-14 mt-3 font-bold bg-transparent text-text-primary" // Added bg-transparent and text-text-primary
          maxLength={27}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setActiveInputRef(titleInputRef)}
          ref={titleInputRef}
          disabled={isLoading} // Disable input while loading
        />
        <textarea
          placeholder="Share your thoughts, dreams, or today's happenings..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="resize-none focus:outline-none text-lg  ml-14 indie-flower bg-transparent text-text-primary w-full pr-40" // Added bg-transparent and text-text-primary
          onKeyDown={handleTextAreaKeyDown}
          onFocus={() => setActiveInputRef(contentTextAreaRef)}
          ref={contentTextAreaRef}
          disabled={isLoading} // Disable textarea while loading
        />

        {/* NEW: Image Upload Section */}
        {imagePreview && (
          <div className=" w-64 h-48 overflow-hidden ml-14 mb-5">
            <img
              src={imagePreview}
              alt="Image Preview"
              className="max-w-full max-h-full object-contain rounded-xl"
            />
          </div>
        )}

        {/* Move the custom image upload button here, next to the title/close button area */}
        <div className="absolute top-3 right-3">
          {" "}
          {/* Position top-right */}
          {/* Hidden file input */}
          <input
            type="file"
            id="image-upload"
            accept="image/*"
            onChange={handleFileChange}
            disabled={isLoading}
            ref={fileInputRef} // Assign ref
            className="hidden" // HIDE THE DEFAULT INPUT
          />
          {/* Custom button to trigger file input */}
          <button
            type="button" // Important: type="button" to prevent form submission
            onClick={handleCustomButtonClick}
            disabled={isLoading}
            className="p-5.5 cursor-pointer rounded-xl bg-bg-inner-card text-text-muted hover:bg-accent-blue-hover hover:text-text-dark transition duration-150 hover:scale-105 active:scale-95"
          >
            <RiImageAddFill size={30} /> {/* Image icon */}
          </button>
        </div>
        {/* END NEW: Image Upload Section */}

        <div className="border-t flex justify-between p-3 px-3.5 items-center border-border relative z-10">
          <div className="relative">
            <button
              type="button"
              onClick={handleEmojiButtonClick}
              className="text-2xl cursor-pointer hover:scale-110 transition-transform duration-150 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              aria-label="Toggle emoji picker"
              disabled={isLoading} // Disable while loading
            >
              😊
            </button>
            {showEmojiPicker && (
              <span
                className="absolute z-50 bottom-full left-0 mb-2"
                ref={emojiPickerRef}
              >
                {" "}
                {/* Adjusted positioning */}
                <EmojiPicker onEmojiClick={onEmojiClick} />
              </span>
            )}
          </div>
          <button
            className="px-3.5 py-1 focus:outline-none focus:ring-3 focus:ring-blue-300 focus:ring-offset-1 focus:border-blue-300 hover:scale-105 duration-150 active:scale-95 hover:shadow-md border border-border-pink rounded-full flex items-center gap-3 text-lg font-bold cursor-pointer hover:bg-accent-pink-hover bg-accent-pink-primary disabled:opacity-50 disabled:cursor-not-allowed"
            type="submit"
            disabled={isLoading} // Disable button while loading
          >
            <span>
              <IoChatbubbleSharp />
            </span>
            {isLoading ? "Posting..." : "Post"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default JournalEntryForm;
