import { IoChatbubbleSharp } from "react-icons/io5";
import { useGetCommentsForEntryQuery } from "../../api/journalApi";

function CommentsCount({entry}) {
    const { data: comments = [] } = useGetCommentsForEntryQuery(entry.id);

  return (
    <p className="flex gap-1 items-center text-xl">
      <span className="text-text-muted">
        <IoChatbubbleSharp />
      </span>
      {comments.length}
    </p>
  );
}

export default CommentsCount;
