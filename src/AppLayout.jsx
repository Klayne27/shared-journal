import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { useRef } from "react";

function AppLayout() {
  const mainContentRef = useRef(null)

  return (
    <div className="grid grid-cols-[1fr_5fr] grid-rows-[auto_1fr] h-dvh bg-bg-secondary">
      <Header mainContentRef={mainContentRef} />
      <Sidebar />
      <div className="overflow-y-auto bg-bg-dark" ref={mainContentRef}>
        <div className="flex flex-col">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AppLayout;
