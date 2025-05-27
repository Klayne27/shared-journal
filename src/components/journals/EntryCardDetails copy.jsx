import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import TimeAgo from "../../utils/TimeAgo"

function EntryCardDetails({
  entry,
  userId,
  handleBookmarkToggle,
  isTogglingBookmark,
  isBookmarkedByCurrentUser,
}) {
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
      <div
        className={`
          relative p-4 border border-border rounded-md break-words
          indie-flower text-xl h-64 overflow-hidden
          bg-bg-inner-card
        `}
      >
        {entry.content}
        {entry.image_url && ( // NEW: Conditionally render image if URL exists
          <div className="w-full h-48 overflow-hidden">
            <img
              src={entry.image_url}
              alt={entry.title}
              className="max-w-full max-h-full object-contain" // object-cover ensures image fills container without distortion
            />
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-bg-inner-card to-transparent pointer-events-none"></div>
      </div>
    </>
  );
}

export default EntryCardDetails;
