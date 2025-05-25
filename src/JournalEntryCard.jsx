import { useSelector } from "react-redux";
import {
  useAddReactionMutation,
  useDeleteReactionMutation,
  useGetCommentsForEntryQuery,
  useGetReactionsForEntryQuery,
  useToggleBookmarkMutation,
} from "./api/journalApi";
import { IoChatbubbleSharp } from "react-icons/io5";
import { FaBookmark, FaRegBookmark } from "react-icons/fa";

function JournalEntryCard({ entry, onClick, isSelected }) {
  const { user } = useSelector((state) => state.auth);
  const userId = user?.id;

  // Use the toggleBookmark mutation hook from RTK Query
  const [toggleBookmark, { isLoading: isTogglingBookmark }] = useToggleBookmarkMutation();

  // Determine if the entry is currently bookmarked by the current user.
  // This 'isBookmarked' flag needs to be present on the 'entry' object.
  // We'll ensure this is added to entries in HomeJournal and Bookmarks.jsx later.
  const isBookmarkedByCurrentUser = entry.isBookmarked || false; // Default to false if not provided

  const handleBookmarkToggle = async (e) => {
    e.stopPropagation();
    if (!userId) {
      alert("Please log in to bookmark entries.");
      return;
    }
    try {
      // Call the mutation with the necessary data
      await toggleBookmark({
        entryId: entry.id, // The ID of the journal entry
        userId: userId, // The ID of the current user
        isBookmarked: isBookmarkedByCurrentUser, // Pass current state to determine action (add/remove)
      }).unwrap(); // .unwrap() allows handling errors directly with try/catch
      console.log(`Bookmark toggled for entry ${entry.id}`);
    } catch (error) {
      console.error("Failed to toggle bookmark:", error);
      alert("Failed to toggle bookmark. Please try again.");
    }
  };

  const [addReaction] = useAddReactionMutation();
  const [deleteReaction] = useDeleteReactionMutation();

  const {
    data: reactions = [],
    isLoading: isLoadingReactions,
    refetch,
  } = useGetReactionsForEntryQuery(entry.id);

  const { data = [] } = useGetCommentsForEntryQuery(entry.id);

  const createdAtDate = new Date(entry.created_at);
  const formattedDate = createdAtDate.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const groupedReactions = reactions.reduce((acc, reaction) => {
    acc[reaction.type] = (acc[reaction.type] || 0) + 1;
    return acc;
  }, {});

  const hasUserReactedWithType = (type) =>
    reactions.some((r) => r.user_id === user?.id && r.type === type);

  const getUserReactionId = (type) =>
    reactions.find((r) => r.user_id === user?.id && r.type === type)?.id;

  const handleReactionToggle = async (type) => {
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
      <p
        className={`text-base font-semibold ${
          entry.user_id === "44c8b849-aa86-4c04-a50b-110dacc71021"
            ? "text-blue-500"
            : "text-red-500"
        }`}
      >
        {entry.author_name}{" "}
        <span className="text-xs text-text-muted">{formattedDate}</span>
      </p>
      <p className="font-bold text-2xl mb-2">{entry.title}</p>
      {userId && (
        <button
          onClick={handleBookmarkToggle}
          disabled={isTogglingBookmark} // Disable button while the toggle is in progress
          className={`absolute top-2 right-2 p-2 rounded-full text-xl transition duration-200 ${
            isBookmarkedByCurrentUser
              ? "text-amber-500 hover:text-amber-400"
              : "text-gray-500 hover:text-gray-600"
          } ${isTogglingBookmark ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
          focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200`}
          aria-label={
            isBookmarkedByCurrentUser ? "Remove from bookmarks" : "Add to bookmarks"
          }
        >
          {isBookmarkedByCurrentUser ? <FaBookmark /> : <FaRegBookmark />}
        </button>
      )}
      <div
        className={`
          relative p-4 border border-border rounded-md break-words
          indie-flower text-xl h-64 overflow-hidden
          bg-bg-inner-card
        `}
      >
        {entry.content}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-bg-inner-card to-transparent pointer-events-none"></div>
      </div>

      <div className="flex justify-between mt-4">
        <p className="flex gap-1 items-center text-xl">
          <span>
            <IoChatbubbleSharp />
          </span>
          {data.length}
        </p>
        {isLoadingReactions ? (
          <p className="text-gray-400">Loading reactions...</p>
        ) : (
          <div className="flex flex-wrap gap-1">
            {["👍", "❤️", "🫂", "😂"].map((emoji) => (
              <button
                key={emoji}
                onClick={(e) => {
                  e.stopPropagation();
                  handleReactionToggle(emoji);
                }}
                className={`
                      flex items-center gap-1 p-1 px-2 rounded-lg border cursor-pointer transition duration-200
                      ${
                        hasUserReactedWithType(emoji)
                          ? "bg-panel-blue-toggle text-black border border-panel-blue-border hover:bg-panel-blue-primary"
                          : "bg-panel-blue-primary text-black border-none hover:bg-panel-blue-hover"
                      }
                      transition-colors duration-200
                    `}
              >
                <span>{emoji}</span>
                <span className="text-sm">{groupedReactions[emoji] || 0}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default JournalEntryCard;
