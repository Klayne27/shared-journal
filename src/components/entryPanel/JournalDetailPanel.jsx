import toast from "react-hot-toast";
import ReactionButtons from "../ui/ReactionButtons";
import PanelEntryDetails from "../entryPanel/PanelEntryDetails";
import PanelCommentSection from "../entryPanel/PanelCommentSection";
import PanelCommentInput from "../entryPanel/PanelCommentInput";
import { useRef, useState, useEffect } from "react";
import { IoIosCloseCircle } from "react-icons/io";
import { useSelector } from "react-redux";
import {
  useGetCommentsForEntryQuery,
  useDeleteCommentMutation,
  useAddCommentMutation,
} from "../../api/journalApi"

function JournalDetailPanel({ entry, onClose }) {
  const { user } = useSelector((state) => state.auth);

  const [newCommentContent, setNewCommentContent] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const commentsContainerRef = useRef(null);
  const commentInputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const panelRef = useRef(null);

  const [deleteComment] = useDeleteCommentMutation();
  const [addComment] = useAddCommentMutation();

  const {
    data: comments = [],
    isLoading: isLoadingComments,
    refetch: refetchComments,
  } = useGetCommentsForEntryQuery(entry.id);

  const handleAddComment = async (e) => {
    e.preventDefault();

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

  const handleEmojiButtonClick = () => {
    setShowEmojiPicker((prev) => !prev);
    if (commentInputRef.current) {
      commentInputRef.current.focus();
    }
  };

  if (!entry) return null;

  return (
    <div
      ref={panelRef}
      className={`
        bg-bg-dark border-border border p-6 rounded-xl shadow-2xl
        transition-transform duration-300 ease-out
        relative flex flex-col h-[82.5vh]
        
      `} // overflow-y-auto max-h-[calc(100vh-150px)] might need idk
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
        <PanelEntryDetails entry={entry} />

        <div className="border-t border-border border-b mb-4 pl-3 py-2">
          <ReactionButtons entry={entry} />
        </div>

        <div className="space-y-3 mb-4">
          <PanelCommentSection
            isLoadingComments={isLoadingComments}
            comments={comments}
            user={user}
            handleDeleteComment={handleDeleteComment}
          />
        </div>
      </div>

      <div className="pt-4 border-border mt-auto bg-bg-dark z-10">
        <PanelCommentInput
          handleAddComment={handleAddComment}
          newCommentContent={newCommentContent}
          setNewCommentContent={setNewCommentContent}
          commentInputRef={commentInputRef}
          handleEmojiButtonClick={handleEmojiButtonClick}
          onEmojiClick={onEmojiClick}
          showEmojiPicker={showEmojiPicker}
          emojiPickerRef={emojiPickerRef}
        />
      </div>
    </div>
  );
}

export default JournalDetailPanel;
