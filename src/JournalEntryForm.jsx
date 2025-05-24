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
    if(!content.trim() || !user) return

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

  return (
    <div className="flex justify-center col-span-3 relative">
      <form className="border rounded-xl w-full flex flex-col" ref={formRef} >
        <IoIosCloseCircle
          className="absolute left-2.5 top-4 h-8 w-8 cursor-pointer"
          onClick={onFormOpen}
        />
        <input placeholder="TITLE" className="focus:outline-none text-xl ml-12 mt-3" value={title} onChange={e => setTitle(e.target.value)} />
        <textarea
          placeholder="What happened today?"
          value={content} onChange={e => setContent(e.target.value)}
          className="resize-none focus:outline-none text-sm pb-10 ml-12 h-24"
        />
        <div className="border-t flex justify-between p-3 px-3.5 items-center">
          <p>Emoji</p>
          <button className="px-3.5 py-1 border rounded-full flex items-center gap-3 text-lg font-bold cursor-pointer" onClick={handleSubmit}>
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
