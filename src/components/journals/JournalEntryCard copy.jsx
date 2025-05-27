import { useSelector } from "react-redux";
import { useToggleBookmarkMutation } from "../../api/journalApi"
import toast from "react-hot-toast";
import ReactionButtons from "../ui/ReactionButtons";
import EntryCardDetails from "./EntryCardDetails";
import CommentsCount from "../ui/CommentsCount";

function JournalEntryCard({ entry, onClick, isSelected }) {
  const { user } = useSelector((state) => state.auth);

  const userId = user?.id;

  const [toggleBookmark, { isLoading: isTogglingBookmark }] = useToggleBookmarkMutation();

  const isBookmarkedByCurrentUser = entry.isBookmarked || false;

  const handleBookmarkToggle = async (e) => {
    e.stopPropagation();

    try {
      await toggleBookmark({
        entryId: entry.id,
        userId: userId,
        isBookmarked: isBookmarkedByCurrentUser,
      }).unwrap();
      isBookmarkedByCurrentUser
        ? toast.success("Bookmark removed!")
        : toast.success("Bookmark added!");
    } catch (error) {
      console.error("Failed to toggle bookmark:", error);
      toast.error("Failed to toggle bookmark");
    }
  };

  return (
    <div
      className={`
        mt-4 p-4 rounded-xl relative cursor-pointer
        transition-all duration-200 ease-in-out
        hover:-translate-y-1 border hover:shadow-xl
        hover:bg-accent-blue-hover
        border-border
        ${isSelected ? " bg-accent-blue-hover" : "bg-bg-tertiary"}
      `}
      onClick={onClick}
    >
      
      <EntryCardDetails
        entry={entry}
        userId={user?.id}
        handleBookmarkToggle={handleBookmarkToggle}
        isTogglingBookmark={isTogglingBookmark}
        isBookmarkedByCurrentUser={isBookmarkedByCurrentUser}
      />

      <div className="flex justify-between mt-4">
        <CommentsCount entry={entry} />
        <ReactionButtons entry={entry} />
      </div>

    </div>
  );
}

export default JournalEntryCard;
