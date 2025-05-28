import { IoChatbubbleSharp } from "react-icons/io5";
import { useSelector } from "react-redux";

function PanelEntryDetails({ entry }) {
  const { user } = useSelector((state) => state.auth);
  const createdAtDate = new Date(entry.created_at);
  const formattedDate = createdAtDate.toLocaleString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    month: "2-digit",
    year: "2-digit",
    day: "numeric",
  });

  console.log(user);

  // Check if image_url exists and is not an empty string
  const hasImage = entry.image_url && entry.image_url !== "";

  return (
    <>
      <h2 className="text-4xl font-bold mb-4 flex flex-col gap-4 break-words">
        <span>
          <IoChatbubbleSharp size={40} />
        </span>
        {entry.title}
      </h2>
      <div
        className={`text-sm mb-4 grid grid-cols-[1fr_11fr] ${
          entry.user_id === "44c8b849-aa86-4c04-a50b-110dacc71021"
            ? "text-blue-500"
            : "text-red-500"
        }`}
      >
        {entry.profiles?.avatar_url ? (
          <img
            src={entry.profiles.avatar_url}
            alt={`${entry.profiles.username}'s avatar`}
            className="w-11 h-11 rounded-full object-cover inline-flex"
          />
        ) : (
          <div className="w-11 h-11 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 text-sm font-bold">
            {entry.profiles?.username ? entry.profiles.username[0].toUpperCase() : "?"}
          </div>
        )}
        <div>
          <span className="text-lg font-bold mr-2">{entry.author_name}</span>
          <span className="text-text-dark font-semibold">{formattedDate}</span>
          <div className="max-w-none text-lg text-text-dark leading-relaxed mb-6">
            <p className="break-words indie-flower text-xl">{entry.content}</p>
          </div>
        </div>
      </div>

      {/* Conditionally render image if available, before content */}
      {hasImage && (
        <div className="mb-6 rounded-md p-1">
          {" "}
          {/* Added border and padding for visual separation */}
          <div className="max-w-lg mx-auto max-h-64 overflow-hidden  flex items-center justify-center">
            {" "}
            {/* Set max-height for the container */}
            <img
              src={entry.image_url}
              alt={entry.title || "Journal Entry Image"}
              className="max-w-lg max-h-64 object-contain rounded-xl" // Use object-contain to show the entire image
            />
          </div>
        </div>
      )}
    </>
  );
}

export default PanelEntryDetails;
