import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";

function AppLayout() {
  return (
    <div className="grid grid-cols-[1fr_5fr] grid-rows-[auto_1fr] h-dvh bg-stone-800">
      <Header />
      <Sidebar />
      <div className="overflow-y-auto bg-stone-700">
        <div className="flex flex-col gap-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AppLayout;
