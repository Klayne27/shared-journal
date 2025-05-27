import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import TimeAgo from "../../utils/TimeAgo";

function EntryCardDetails({
  entry,
  userId,
  handleBookmarkToggle,
  isTogglingBookmark,
  isBookmarkedByCurrentUser,
}) {
  const hasImage = entry.image_url && entry.image_url !== ""; // Check if image_url exists and is not empty

  return (
    <>
      <p
        className={`text-base font-semibold ${
          entry.user_id === "44c8b849-aa86-4c04-a50b-110dacc71021"
            ? "text-blue-500"
            : "text-red-500"
        }`}
      >
        {entry.author_name}{" "}
        <span className="text-xs text-text-muted">
          <TimeAgo timestamp={entry.created_at} />
        </span>
      </p>
      <p className="font-bold text-2xl mb-2">{entry.title}</p>
      {userId && (
        <button
          onClick={handleBookmarkToggle}
          disabled={isTogglingBookmark}
          className={`absolute top-2 right-2 p-2 rounded-full text-xl transition duration-200 ${
            isBookmarkedByCurrentUser
              ? "text-amber-500 hover:text-amber-400"
              : "text-text-dark hover:text-text-subtle"
          } ${isTogglingBookmark ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
          focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200`}
          aria-label={
            isBookmarkedByCurrentUser ? "Remove from bookmarks" : "Add to bookmarks"
          }
        >
          {isBookmarkedByCurrentUser ? <FaBookmark /> : <FaRegBookmark />}
        </button>
      )}

      {/* Conditional rendering based on hasImage */}
      {hasImage ? (
        // If there's an image, show the image only in a container
        <div className="relative p-0 border border-border rounded-md w-full h-64 overflow-hidden bg-bg-inner-card flex items-center justify-center">
          <img
            src={entry.image_url}
            alt={entry.title || "Journal Entry Image"}
            className="w-full h-full object-cover" // object-cover to make the image fill the container
          />
          {/* Optional: Add a subtle overlay or gradient if you want text to pop */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        </div>
      ) : (
        // If no image, show the text content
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
      )}
    </>
  );
}

export default EntryCardDetails;
