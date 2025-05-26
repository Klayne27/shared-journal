import {  useRef, useState } from "react";
import { IoIosCloseCircle } from "react-icons/io";
import { IoChatbubbleSharp } from "react-icons/io5";
import { useForm } from "./contexts/FormProvider";
import { useAddJournalEntryMutation } from "./api/journalApi";
import { useSelector } from "react-redux";
import EmojiPicker from "emoji-picker-react";

function JournalEntryForm() {
  const { content, setContent, title, setTitle, onFormOpen } = useForm();
  const [addJournalEntry] = useAddJournalEntryMutation();
  const { user } = useSelector((state) => state.auth);

  const formRef = useRef(null);
  const titleInputRef = useRef(null);
  const contentTextAreaRef = useRef(null);
  const emojiPickerRef = useRef(null); 

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeInputRef, setActiveInputRef] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || !title) return;

    try {
      await addJournalEntry({
        content,
        title,
        userId: user.id,
        userEmail: user.email,
      }).unwrap();
      setTitle("");
      setContent("");
      onFormOpen();
    } catch (error) {
      console.error("Failed to add entry", { error });
    }
  };

  const handleTextAreaKeyDown = (e) => {
    if (!title || !content) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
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

  // Handler for emoji button click, focusing the active input
  const handleEmojiButtonClick = () => {
    setShowEmojiPicker((prev) => !prev);
    // Focus the last active input if it exists
    if (activeInputRef && activeInputRef.current) {
      activeInputRef.current.focus();
    }
    // If no input was active, or if you want a default, focus the title input
    else if (titleInputRef.current) {
      titleInputRef.current.focus();
    }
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
          onClick={onFormOpen}
        />
        <input
          placeholder="Title"
          className="focus:outline-none text-2xl ml-14 mt-3 font-bold"
          maxLength={27}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setActiveInputRef(titleInputRef)}
          ref={titleInputRef}
        />
        <textarea
          placeholder="Share your thoughts, dreams, or today's happenings..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="resize-none focus:outline-none text-lg pb-10 ml-14 h-24 indie-flower"
          onKeyDown={handleTextAreaKeyDown}
          onFocus={() => setActiveInputRef(contentTextAreaRef)}
          ref={contentTextAreaRef}
        />
        <div className="border-t flex justify-between p-3 px-3.5 items-center border-border relative z-10">
          <div className="relative">
            <button
              type="button"
              onClick={handleEmojiButtonClick} // Use the new handler
              className="text-2xl cursor-pointer hover:scale-110 transition-transform duration-150 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              aria-label="Toggle emoji picker"
            >
              😊
            </button>
            {showEmojiPicker && (
              <span className="absolute z-50" ref={emojiPickerRef}>
                <EmojiPicker onEmojiClick={onEmojiClick} />
              </span>
            )}
          </div>
          <button
            className="px-3.5 py-1 focus:outline-none focus:ring-3 focus:ring-blue-300 focus:ring-offset-1 focus:border-blue-300 hover:scale-105 duration-150 active:scale-95 hover:shadow-md border border-border-pink rounded-full flex items-center gap-3 text-lg font-bold cursor-pointer hover:bg-accent-pink-hover bg-accent-pink-primary"
            type="submit"
          >
            <span>
              <IoChatbubbleSharp />
            </span>
            Post
          </button>
        </div>
      </form>
    </div>
  );
}

export default JournalEntryForm;
