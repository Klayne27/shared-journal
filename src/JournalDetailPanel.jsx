import { useRef, useState, useEffect } from "react";
import { IoIosCloseCircle } from "react-icons/io";
import { IoChatbubbleSharp } from "react-icons/io5";
import { useSelector } from "react-redux";
import {
  useGetReactionsForEntryQuery,
  useAddReactionMutation,
  useDeleteReactionMutation,
  useGetCommentsForEntryQuery,
  useAddCommentMutation,
  useDeleteCommentMutation,
} from "./api/journalApi";
import EmojiPicker from "emoji-picker-react";

function JournalDetailPanel({ entry, onClose, className }) {
  const { user } = useSelector((state) => state.auth);

  const commentInputRef = useRef(null); // Ref for the comment input
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [newCommentContent, setNewCommentContent] = useState("");

  const {
    data: reactions = [],
    isLoading: isLoadingReactions,
    refetch,
  } = useGetReactionsForEntryQuery(entry.id);
  const [addReaction] = useAddReactionMutation();
  const [deleteReaction] = useDeleteReactionMutation();

  const groupedReactions = reactions.reduce((acc, reaction) => {
    acc[reaction.type] = (acc[reaction.type] || 0) + 1;
    return acc;
  }, {});

  const hasUserReactedWithType = (type) =>
    reactions.some((r) => r.user_id === user?.id && r.type === type);

  const getUserReactionId = (type) =>
    reactions.find((r) => r.user_id === user?.id && r.type === type)?.id;

  const handleReactionToggle = async (type) => {
    if (!user) {
      alert("Please log in to react!");
      return;
    }

    if (hasUserReactedWithType(type)) {
      const reactionIdToDelete = getUserReactionId(type);
      try {
        await deleteReaction({
          reactionId: reactionIdToDelete,
        }).unwrap();
        await refetch();
      } catch (error) {
        console.error("Failed to delete reaction:", error);
        alert("Failed to remove reaction.");
      }
    } else {
      try {
        await addReaction({
          entryId: entry.id,
          userId: user.id,
          userEmail: user.email,
          type,
        }).unwrap();
      } catch (error) {
        console.error("Failed to add reaction:", error);
        alert("Failed to add reaction.");
      }
    }
  };

  const { data: comments = [], isLoading: isLoadingComments } =
    useGetCommentsForEntryQuery(entry.id);
  const [addComment] = useAddCommentMutation();
  const [deleteComment] = useDeleteCommentMutation();

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newCommentContent.trim() || !user) {
      alert("Please enter a comment and ensure you are logged in.");
      return;
    }

    try {
      await addComment({
        entryId: entry.id,
        userId: user.id,
        userEmail: user.email,
        content: newCommentContent,
      }).unwrap();
      setNewCommentContent("");
    } catch (error) {
      console.error("Failed to add comment:", error);
      alert("Failed to add comment.");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment({ commentId }).unwrap();
    } catch (error) {
      console.error("Failed to delete comment:", error);
      alert("Failed to delete comment.");
    }
  };

  const onEmojiClick = (emojiData) => {
    const emoji = emojiData.emoji;
    if (commentInputRef.current) {
      // Directly use commentInputRef here
      const input = commentInputRef.current;
      const { selectionStart, selectionEnd } = input;

      const currentValue = input.value;
      const newValue =
        currentValue.substring(0, selectionStart) +
        emoji +
        currentValue.substring(selectionEnd);

      setNewCommentContent(newValue);

      setTimeout(() => {
        input.focus();
        input.setSelectionRange(
          selectionStart + emoji.length,
          selectionStart + emoji.length
        );
      }, 0);
    }
    // setShowEmojiPicker(false); // Uncomment to close picker after selection
  };

  // Handle click outside the picker AND the main panel
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if the click is outside the comment input ref AND outside the emoji picker itself
      // The `closest` method checks if the clicked element or any of its ancestors match the selector.
      if (
        commentInputRef.current &&
        !commentInputRef.current.contains(event.target) &&
        !event.target.closest(".EmojiPickerReact")
      ) {
        setShowEmojiPicker(false);
      }

      // If the click is outside the JournalDetailPanel AND outside the EmojiPickerReact
      // This is for the main panel close, ensure it doesn't clash with picker interaction
      if (
        !event.target.closest(".JournalDetailPanel") &&
        !event.target.closest(".EmojiPickerReact")
      ) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]); // Add onClose to dependencies to avoid stale closures

  const handleEmojiButtonClick = (e) => {
    e.stopPropagation(); // <--- THIS IS THE CRUCIAL LINE
    setShowEmojiPicker(!showEmojiPicker);
    if (commentInputRef.current) {
      commentInputRef.current.focus(); // Focus the input when the emoji button is clicked
    }
  };

  if (!entry) return null;

  const createdAtDate = new Date(entry.created_at);
  const formattedDate = createdAtDate.toLocaleString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const authorDisplayName = entry.user_email
    ? entry.user_email.split("@")[0]
    : "Anonymous";

  return (
    <div
      className={`JournalDetailPanel // Add a class for the overall panel for the handleClickOutside
        bg-bg-dark border-border border p-6 rounded-xl shadow-2xl
        transition-transform duration-300 ease-out
        relative flex flex-col h-[82.5vh]
        ${className}
      `}
    >
      <div className="border-b border-border pb-3 mb-1">
        <p className="pl-5 font-bold truncate">{entry.title}</p>

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-3xl cursor-pointer z-10 text-text-muted hover:text-text-dark hover:scale-105 duration-300"
        >
          <IoIosCloseCircle className="w-8 h-8" />
        </button>
      </div>
      <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar">
        <div>
          <h2 className="text-4xl font-bold mb-4 flex flex-col gap-4 break-words">
            <span>
              <IoChatbubbleSharp size={40} />
            </span>
            {entry.title}
          </h2>
          <p
            className={`text-sm mb-4 ${
              authorDisplayName === "wayne" ? "text-blue-400" : "text-red-400"
            }`}
          >
            {authorDisplayName.slice(0, 1).toUpperCase() + authorDisplayName.slice(1)}{" "}
            <span className="text-text-muted">{formattedDate}</span>
          </p>

          <div className="max-w-none text-lg leading-relaxed mb-6">
            <p className="break-words indie-flower text-2xl">{entry.content}</p>
          </div>

          <div className="border-t border-border border-b mb-4 pl-3 py-2">
            {" "}
            {isLoadingReactions ? (
              <p className="text-gray-400">Loading reactions...</p>
            ) : (
              <div className="flex flex-wrap gap-1">
                {["👍", "❤️", "😂"].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleReactionToggle(emoji)}
                    className={`
                      flex items-center gap-1 p-1 px-2 rounded-lg border cursor-pointer
                      ${
                        hasUserReactedWithType(emoji)
                          ? "bg-panel-blue-toggle text-text-dark border border-panel-blue-border"
                          : "bg-panel-blue-primary text-text-dark border-none hover:bg-panel-blue-hover"
                      }
                      transition-colors duration-200
                    `}
                    disabled={!user}
                  >
                    <span>{emoji}</span>
                    <span className="text-sm">{groupedReactions[emoji] || 0}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3 mb-4">
          {isLoadingComments ? (
            <p className="text-gray-400">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="text-gray-400 text-sm">
              No comments yet. Be the first to add one!
            </p>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className="bg-panel-blue-primary p-3 rounded-md text-sm"
              >
                <div className="flex justify-between items-start mb-1">
                  <p
                    className={`font-semibold ${
                      comment.user_email.split("@")[0] === "wayne"
                        ? "text-blue-500"
                        : "text-red-500"
                    }`}
                  >
                    {comment.user_email.split("@")[0].slice(0, 1).toUpperCase() +
                      comment.user_email.split("@")[0].slice(1)}
                    <span className="text-xs text-gray-500 ml-2">
                      {new Date(comment.created_at).toLocaleString(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                        month: "2-digit",
                        year: "2-digit",
                        day: "numeric",
                      })}
                    </span>
                  </p>
                  {user && user.id === comment.user_id && (
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="text-gray-500 hover:text-red-500 text-lg cursor-pointer hover:scale-110 duration-200"
                      title="Delete comment"
                    >
                      <IoIosCloseCircle />
                    </button>
                  )}
                </div>
                <p className="text-text-dark indie-flower break-words">
                  {comment.content}
                </p>
              </div>
            ))
          )}
        </div>
      </div>{" "}
      <div className="pt-4 border-border mt-auto bg-bg-dark z-10">
        {" "}
        <form onSubmit={handleAddComment} className="flex gap-2 relative">
          <div className="relative flex-grow">
            <input
              type="text"
              placeholder={user ? "Add a comment..." : "Log in to comment..."}
              value={newCommentContent}
              onChange={(e) => setNewCommentContent(e.target.value)}
              onFocus={() => {
                /* No need for setActiveInputRef directly here */
              }} // Removed activeInputRef logic
              ref={commentInputRef}
              className="w-full py-3 pl-5 pr-10 rounded-md bg-panel-blue-hover focus:outline-none focus:border-blue-500 text-text-dark placeholder-gray-500"
              disabled={!user}
            />
            <button
              type="button"
              onClick={handleEmojiButtonClick} // Use the new handler here
              className="absolute inset-y-0 right-2 flex items-center text-2xl cursor-pointer hover:scale-110 transition-transform duration-150 z-20"
              aria-label="Toggle emoji picker"
              disabled={!user}
            >
              😊
            </button>
            {showEmojiPicker && (
              <div className="absolute bottom-full right-0 mb-2 z-50">
                <EmojiPicker onEmojiClick={onEmojiClick} />
              </div>
            )}
          </div>
          <button
            type="submit"
            className={`border-border-color cursor-pointer hover:scale-105 transition duration-150 text-text-dark px-3 py-1 rounded-full bg-[#a2d2ff] hover:text-text-dark flex items-center hover:bg-[#86c2ff]`}
            disabled={!user || !newCommentContent.trim()}
          >
            <IoChatbubbleSharp />
            Send
          </button>
        </form>
      </div>{" "}
    </div>
  );
}

export default JournalDetailPanel;
