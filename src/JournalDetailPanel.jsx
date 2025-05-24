import { IoIosCloseCircle } from "react-icons/io";

function JournalDetailPanel({ entry, onClose, className }) {
  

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
      className={`
        bg-bg-dark border-border border p-6 rounded-lg shadow-2xl
        transition-transform duration-300 ease-out
        relative
        ${className}
      `}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-text-muted hover:text-white text-3xl cursor-pointer"
      >
        <IoIosCloseCircle />
      </button>

      <h2 className="text-3xl font-bold mb-4">{entry.title}</h2>
      <p
        className={`text-sm mb-4 ${
          authorDisplayName === "wayne" ? "text-blue-400" : "text-red-400"
        }`}
      >
        {authorDisplayName.slice(0, 1).toUpperCase() + authorDisplayName.slice(1)}{" "}
        <span className="text-text-muted">{formattedDate}</span>
      </p>

      <div className="max-w-none text-lg leading-relaxed mb-6">
        <p className="break-words">{entry.content}</p>
      </div>

      <div className="border-t border-gray-700 pt-4 mt-auto">
        <h3 className="text-xl font-semibold mb-2">Comments</h3>
        <p className="text-text-muted">No comments yet.</p>
        <h3 className="text-xl font-semibold mt-4 mb-2">Reactions</h3>
        <p className="text-text-muted">No likes yet.</p>
      </div>
    </div>
  );
}

export default JournalDetailPanel;
