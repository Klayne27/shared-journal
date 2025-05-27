import { useSelector } from "react-redux";
import {
  useAddReactionMutation,
  useDeleteReactionMutation,
  useGetReactionsForEntryQuery,
} from "../../api/journalApi"
import toast from "react-hot-toast";

function ReactionButtons({entry}) {
  const { user } = useSelector((state) => state.auth);

  const [deleteReaction] = useDeleteReactionMutation();
  const [addReaction] = useAddReactionMutation();

  const {
    data: reactions = [],
    isLoading: isLoadingReactions,
    refetch,
  } = useGetReactionsForEntryQuery(entry.id);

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
        toast.error("Failed to remove reaction.")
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
        toast.error("Failed to add reaction.")
      }
    }
  };

  return (
    <>
      {isLoadingReactions ? (
        <p className="text-gray-400">Loading reactions...</p>
      ) : (
        <div className="flex flex-wrap gap-1">
          {["👍", "❤️", "🫂", "😂", "😡"].map((emoji) => (
            <button
              key={emoji}
              onClick={(e) => {
                e.stopPropagation()
                handleReactionToggle(emoji)
              }}
              className={`
                      flex items-center gap-1 p-1 px-2 rounded-md  cursor-pointer
                      ${
                        hasUserReactedWithType(emoji)
                          ? "bg-panel-blue-toggle text-black  hover:bg-[#72aee0]"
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
    </>
  );
}

export default ReactionButtons;
