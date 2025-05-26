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
import toast from "react-hot-toast";

function JournalDetailPanel({ entry, onClose, className }) {
  const { user } = useSelector((state) => state.auth);

  const commentInputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const panelRef = useRef(null);
  const commentsContainerRef = useRef(null);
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

  const {
    data: comments = [],
    isLoading: isLoadingComments,
    refetch: refetchComments,
  } = useGetCommentsForEntryQuery(entry.id);
  const [addComment] = useAddCommentMutation();
  const [deleteComment] = useDeleteCommentMutation();

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newCommentContent.trim() || !user) {
      toast.error("Please enter a comment and ensure you are logged in.");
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
      await refetchComments();

    } catch (error) {
      console.error("Failed to add comment:", error);
      toast.error("Failed to add comment.");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment({ commentId }).unwrap();
      await refetchComments();
      toast.success("Comment deleted!");
    } catch (error) {
      console.error("Failed to delete comment:", error);
      toast.error("Failed to delete comment.");
    }
  };

  const onEmojiClick = (emojiData) => {
    const emoji = emojiData.emoji;
    if (commentInputRef.current) {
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
    setShowEmojiPicker(false);
  };

  useEffect(() => {
    if (!isLoadingComments && commentsContainerRef.current) {
      commentsContainerRef.current.scrollTop = commentsContainerRef.current.scrollHeight;
    }
  }, [comments, isLoadingComments]);

  // useEffect for closing EmojiPicker on outside click
  useEffect(() => {
    if (showEmojiPicker) {
      const handleDocumentClick = (event) => {
        if (
          commentInputRef.current &&
          !commentInputRef.current.contains(event.target) &&
          emojiPickerRef.current &&
          !emojiPickerRef.current.contains(event.target)
        ) {
          setShowEmojiPicker(false);
        }
      };
      document.addEventListener("mousedown", handleDocumentClick);
      return () => {
        document.removeEventListener("mousedown", handleDocumentClick);
      };
    }
  }, [showEmojiPicker]);

  const handleEmojiButtonClick = () => {
    setShowEmojiPicker((prev) => !prev);
    if (commentInputRef.current) {
      commentInputRef.current.focus();
    }
  };

  if (!entry) return null;

  const createdAtDate = new Date(entry.created_at);
  const formattedDate = createdAtDate.toLocaleString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    month: "2-digit",
    year: "2-digit",
    day: "numeric",
  });

  return (
    <div
      ref={panelRef}
      className={`JournalDetailPanel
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
          className="absolute top-4 right-4 text-3xl cursor-pointer z-10 text-text-dark hover:text-text-muted hover:scale-110 duration-200"
        >
          <IoIosCloseCircle className="w-8 h-8" />
        </button>
      </div>
      <div
        ref={commentsContainerRef}
        className="flex-grow overflow-y-auto pr-2 custom-scrollbar"
      >
        <div>
          <h2 className="text-4xl font-bold mb-4 flex flex-col gap-4 break-words">
            <span>
              <IoChatbubbleSharp size={40} />
            </span>
            {entry.title}
          </h2>
          <div
            className={`text-sm mb-4 ${
              entry.user_id === "44c8b849-aa86-4c04-a50b-110dacc71021"
                ? "text-blue-500"
                : "text-red-500"
            }`}
          >
            <span className="text-lg font-bold">{entry.author_name} </span>
            <span className="text-text-dark font-semibold">{formattedDate}</span>
          </div>

          <div className="max-w-none text-lg leading-relaxed mb-6">
            <p className="break-words indie-flower text-xl">{entry.content}</p>
          </div>

          <div className="border-t border-border border-b mb-4 pl-3 py-2">
            {" "}
            {isLoadingReactions ? (
              <p className="text-gray-400">Loading reactions...</p>
            ) : (
              <div className="flex flex-wrap gap-1">
                {["👍", "❤️", "🫂", "😂", "😡"].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleReactionToggle(emoji)}
                    className={`
                      flex items-center gap-1 p-1 px-2 rounded-md border cursor-pointer
                      ${
                        hasUserReactedWithType(emoji)
                          ? "bg-panel-blue-toggle text-text-dark border border-panel-blue-border hover:bg-[#72aee0]"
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
                className={`p-3 rounded-xl text-sm ${
                  comment.user_id === "44c8b849-aa86-4c04-a50b-110dacc71021"
                    ? "bg-panel-blue-primary"
                    : "bg-[#e7b6cf]"
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <p
                    className={`font-semibold text-base ${
                      comment.user_id === "44c8b849-aa86-4c04-a50b-110dacc71021"
                        ? "text-blue-600"
                        : "text-red-600"
                    }`}
                  >
                    {comment.profiles?.username}
                    <span className="text-xs text-text-muted ml-2">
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
                <p className="text-text-dark indie-flower break-words text-lg">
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
              ref={commentInputRef}
              className={`w-full py-3 pl-5 pr-10 rounded-xl indie-flower text-xl bg-bg-tertiary focus:outline-none focus:border-blue-500 text-text-dark placeholder-gray-500`}
              disabled={!user}
            />
            <button
              type="button"
              onClick={handleEmojiButtonClick}
              className="absolute inset-y-0 right-2 flex items-center text-2xl cursor-pointer hover:scale-110 transition-transform duration-150 z-20"
              aria-label="Toggle emoji picker"
              disabled={!user}
            >
              😊
            </button>
            {showEmojiPicker && (
              <div
                className="absolute bottom-full right-0 mb-2 z-50"
                ref={emojiPickerRef}
              >
                <EmojiPicker onEmojiClick={onEmojiClick} />
              </div>
            )}
          </div>
          <button
            type="submit"
            className={`border-border-color cursor-pointer hover:scale-105 active:scale-95 transition duration-150 text-text-dark px-3 py-1 rounded-full text-lg font-bold bg-[#a2d2ff] hover:text-text-dark flex gap-1 items-center  hover:bg-[#86c2ff] hover:shadow-md`}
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
