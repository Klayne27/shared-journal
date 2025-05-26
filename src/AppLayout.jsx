import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";


function AppLayout() {

  return (
    <div className="grid grid-cols-[1fr_5fr] grid-rows-[auto_1fr] h-dvh bg-bg-secondary dark:bg-bg-secondary-dark transition-colors">
      <Header />
      <Sidebar />
      <div className="overflow-y-auto bg-bg-dark">
        <div className="flex flex-col">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AppLayout;
