import { useEffect, useRef } from "react";
import { IoIosCloseCircle } from "react-icons/io";
import { IoChatbubbleSharp } from "react-icons/io5";
import { useForm } from "./contexts/FormProvider";
import { useAddJournalEntryMutation } from "./api/journalApi";
import {  useSelector } from "react-redux";

function JournalEntryForm() {
  const { content, setContent, title, setTitle, onFormOpen } = useForm();
  const [addJournalEntry] = useAddJournalEntryMutation()
  const {user} = useSelector(state => state.auth)

  const formRef = useRef(null);

  const handleClickOutside = (e) => {
    if (formRef.current && !formRef.current.contains(e.target)) {
      onFormOpen();
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault()
    if(!content.trim() || !title) return

    try {
      await addJournalEntry({
        content,
        title,
        userId: user.id,
        userEmail: user.email,
      }).unwrap();
      setTitle('')
      setContent('')
      onFormOpen()

    } catch (error) {
      console.error("Failed to add entry", {error})
    }
  }

  const handleTextAreaKeyDown = (e) => {
    if (!title || !content) return
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex justify-center relative bg-bg-tertiary rounded-xl border-border-color">
      <form
        className="border border-border rounded-xl w-full flex flex-col "
        ref={formRef}
        onSubmit={handleSubmit}
      >
        <IoIosCloseCircle
          className="absolute left-4 top-4 h-8 w-8 cursor-pointer text-text-muted hover:text-text-dark hover:scale-105 duration-300"
          onClick={onFormOpen}
        />
        <input
          placeholder="TITLE"
          className="focus:outline-none text-2xl ml-14 mt-3 font-bold"
          maxLength={28}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          placeholder="What happened today?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="resize-none focus:outline-none text-lg pb-10 ml-14 h-24 indie-flower"
          onKeyDown={handleTextAreaKeyDown}
        />
        <div className="border-t flex justify-between p-3 px-3.5 items-center border-border">
          <p>Emoji</p>
          <button
            className="px-3.5 py-1 hover:scale-105 duration-150 border rounded-full flex items-center gap-3 text-lg font-bold cursor-pointer hover:bg-accent-pink-hover bg-accent-pink-primary"
            type="submit"
          >
            <span>
              <IoChatbubbleSharp />
            </span>
            Post
          </button>
        </div>
      </form>
    </div>
  );
}

export default JournalEntryForm;
