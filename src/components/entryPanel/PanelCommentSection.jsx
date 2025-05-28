import { IoIosCloseCircle } from "react-icons/io";
import { useSelector } from "react-redux";

function PanelCommentSection({ isLoadingComments, comments, handleDeleteComment }) {
  const { user } = useSelector((state) => state.auth);
  return (
    <>
      {isLoadingComments ? (
        <p className="text-gray-400">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-gray-400 text-sm">No comments yet. Be the first to add one!</p>
      ) : (
        comments.map((comment) => (
          <div
            key={comment.id}
            className={`p-3 rounded-xl text-sm relative ${
              comment.user_id === "44c8b849-aa86-4c04-a50b-110dacc71021"
                ? "bg-panel-blue-primary"
                : "bg-[#e7b6cf]"
            }`}
          >
            <div className="grid grid-cols-[1fr_11fr] w-full">
              {comment.profiles?.avatar_url ? (
                <img
                  src={comment.profiles.avatar_url}
                  alt={`${comment.profiles.username}'s avatar`}
                  className="w-11 h-11 rounded-full object-cover"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 text-sm font-bold">
                  {comment.profiles?.username
                    ? comment.profiles.username[0].toUpperCase()
                    : "?"}
                </div>
              )}
              <div>
                <p
                  className={`font-semibold text-base ${
                    comment.user_id === "44c8b849-aa86-4c04-a50b-110dacc71021"
                      ? "text-blue-600"
                      : "text-red-600"
                  }`}
                >
                  {comment.profiles?.username}
                  <span className="text-xs text-text-muted ml-2">
                    {new Date(comment.created_at).toLocaleString(undefined, {
                      hour: "2-digit",
                      minute: "2-digit",
                      month: "2-digit",
                      year: "2-digit",
                      day: "numeric",
                    })}
                  </span>
                </p>
                <p className="text-text-dark indie-flower break-words text-lg">
                  {comment.content}
                </p>
              </div>
            </div>

            {user && user.id === comment.user_id && (
              <button
                onClick={() => handleDeleteComment(comment.id)}
                className="text-gray-500 hover:text-red-500 text-lg cursor-pointer hover:scale-110 duration-200 absolute right-2 top-2"
                title="Delete comment"
              >
                <IoIosCloseCircle />
              </button>
            )}
          </div>
        ))
      )}
    </>
  );
}

export default PanelCommentSection;
