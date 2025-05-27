import EmojiPicker from "emoji-picker-react";
import { IoChatbubbleSharp } from "react-icons/io5";

function PanelCommentInput({
  handleAddComment,
  handleEmojiButtonClick,
  newCommentContent,
  setNewCommentContent,
  commentInputRef,
  onEmojiClick,
  showEmojiPicker,
  emojiPickerRef
}) {
  return (
    <form onSubmit={handleAddComment} className="flex gap-2 relative">
      <div className="relative flex-grow">
        <input
          type="text"
          placeholder={"Add a comment..."}
          value={newCommentContent}
          onChange={(e) => setNewCommentContent(e.target.value)}
          ref={commentInputRef}
          className={`w-full py-3 pl-5 pr-10 rounded-xl indie-flower text-xl bg-bg-tertiary focus:outline-none focus:border-blue-500 text-text-dark placeholder-gray-500`}
        />
        <button
          type="button"
          onClick={handleEmojiButtonClick}
          className="absolute inset-y-0 right-2 flex items-center text-2xl cursor-pointer hover:scale-110 transition-transform duration-150 z-20"
          aria-label="Toggle emoji picker"
        >
          😊
        </button>
        {showEmojiPicker && (
          <div className="absolute bottom-full right-0 mb-2 z-50" ref={emojiPickerRef}>
            <EmojiPicker onEmojiClick={onEmojiClick} />
          </div>
        )}
      </div>
      <button
        type="submit"
        className={`border-border-color cursor-pointer hover:scale-105 active:scale-95 transition duration-150 text-text-dark px-3 py-1 rounded-full text-lg font-bold bg-[#a2d2ff] hover:text-text-dark flex gap-1 items-center  hover:bg-[#86c2ff] hover:shadow-md`}
        disabled={!newCommentContent.trim()}
      >
        <IoChatbubbleSharp />
        Send
      </button>
    </form>
  );
}

export default PanelCommentInput;
