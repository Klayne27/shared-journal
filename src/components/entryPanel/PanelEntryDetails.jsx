import { IoChatbubbleSharp } from "react-icons/io5";

function PanelEntryDetails({ entry }) {
  const createdAtDate = new Date(entry.created_at);
  const formattedDate = createdAtDate.toLocaleString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    month: "2-digit",
    year: "2-digit",
    day: "numeric",
  });
  return (
    <>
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
    </>
  );
}

export default PanelEntryDetails;
