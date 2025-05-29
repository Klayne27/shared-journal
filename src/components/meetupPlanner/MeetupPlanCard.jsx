import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import { FaEdit, FaTrash } from "react-icons/fa";
import { FaCalendarAlt } from "react-icons/fa";
import { calculateTilt } from "../../utils/calculateTilt";

function MeetupPlanCard({ plan, onEdit, onDelete, isDeleting }) {
  const { user } = useSelector((state) => state.auth);
  const [transformStyle, setTransformStyle] = useState({});
  const [isHovered, setIsHovered] = useState(false);

  const cardRef = useRef(null);

  const hasImage = plan.image_url && plan.image_url !== "";
  const isAuthor = user?.id === plan.author_id;

  const createdAtDate = new Date(plan.created_at);
  const formattedDate = createdAtDate.toLocaleString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    month: "2-digit",
    year: "2-digit",
    day: "numeric",
  });

  const handleMouseMove = (e) => {
    if (cardRef.current) {
      const { rotateX, rotateY, translateY, translateX } = calculateTilt(
        e,
        cardRef.current
      );
      setTransformStyle({
        transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(${translateY}px) translateX(${translateX}px)`,
        transition: "transform 0.1s ease-out",
      });
    }
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    setTransformStyle({ transition: "none" });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTransformStyle({
      transform:
        "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px) translateX(0px)",
      transition: "transform 0.3s ease-out",
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative bg-bg-secondary border border-border rounded-xl p-4 shadow-md hover:shadow-xl transition duration-200 flex flex-col h-full"
      style={transformStyle}
    >
      {isAuthor && (
        <div className="absolute top-3 right-3 flex z-10">
          <button
            onClick={() => onEdit(plan)}
            className="p-2 rounded-full text-blue-400 hover:text-blue-600 hover:scale-110 active:scale-90 transition duration-200 cursor-pointer"
            title="Edit Plan"
            disabled={isDeleting}
          >
            <FaEdit size={20} />
          </button>
          <button
            onClick={() => onDelete(plan.id)}
            className="p-2 rounded-full text-red-400 hover:text-red-600 hover:scale-110 active:scale-90 transition duration-300 cursor-pointer"
            title="Delete Plan"
            disabled={isDeleting}
          >
            <FaTrash size={20} />
          </button>
        </div>
      )}

      <div className="flex justify-between">
        <p className="text-sm font-semibold text-text-muted mb-1">
          {" "}
          <span
            className={
              plan.author_id === "44c8b849-aa86-4c04-a50b-110dacc71021"
                ? "text-blue-500 text-[16px] font-bold"
                : "text-red-500 text-[16px] font-bold"
            }
          >
            {plan.author_name}
          </span>{" "}
          {formattedDate}
        </p>
      </div>
      <h3 className="font-bold text-xl mb-3 text-text-primary pr-12">{plan.title}</h3>

      <div className="mb-3 border border-border rounded-md overflow-hidden h-48 flex items-center justify-center bg-gray-100">
        {hasImage ? (
          <img
            src={plan.image_url}
            alt={plan.title || "Meetup Plan Image"}
            className="max-w-full max-h-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-400">
            <FaCalendarAlt size={48} className="mb-2" />
            <p className="text-sm font-semibold">No Image Provided</p>
            <p className="text-xs">A dream in the making!</p>
          </div>
        )}
      </div>
      <div className="flex-grow text-text-secondary space-y-1 overflow-hidden">
        {plan.dream_date && (
          <p>
            <span className="font-semibold">Date:</span>{" "}
            <span className="font-bold text-blue-500">
              {new Date(plan.dream_date).toLocaleDateString()}
            </span>
          </p>
        )}
        {plan.where_we_go && (
          <p className="break-words border-b p-2">
            <span className="font-semibold">Go:</span> {plan.where_we_go}
          </p>
        )}
        {plan.what_we_do && (
          <p className="break-words border-b p-2">
            <span className="font-semibold ">Do:</span> {plan.what_we_do}
          </p>
        )}
        {plan.what_we_eat && (
          <p className="break-words border-b p-2">
            <span className="font-semibold">Eat:</span> {plan.what_we_eat}
          </p>
        )}
        {plan.things_to_see && (
          <p className="break-words border-b p-2">
            <span className="font-semibold">See:</span> {plan.things_to_see}
          </p>
        )}
        {plan.mood_vibe && (
          <p className="break-words border-b p-2">
            <span className="font-semibold">Vibe:</span> {plan.mood_vibe}
          </p>
        )}
        {plan.notes && (
          <p className="break-words p-3 ">
            <span className="font-semibold">Notes:</span> {plan.notes}
          </p>
        )}
      </div>
    </div>
  );
}

export default MeetupPlanCard;
