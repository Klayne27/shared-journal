import { createContext, useContext, useState } from "react";

const FormContext = createContext();

function FormProvider({ children }) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(null);

  const handleFormOpen = () => {
    setIsFormOpen((form) => !form);
    setTitle('')
    setContent('')
  };

  const value = {
    content,
    setContent,
    title,
    setTitle,
    date,
    setDate,
    isFormOpen,
    onFormOpen: handleFormOpen,
  };

  return <FormContext.Provider value={value}>{children}</FormContext.Provider>;
}

export function useForm() {
  const context = useContext(FormContext);
  if (context === undefined) {
    throw new Error("useJournal must be used within a JournalProvider");
  }
  return context;
}

export default FormProvider;
