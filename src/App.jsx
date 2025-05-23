import Header from "./Header"
import MainBody from "./MainBody"
import Sidebar from "./Sidebar"

function App() {
  return (
    <div className="grid grid-cols-[1fr_5fr] h-screen bg-stone-800">
      <Sidebar />
      <Header />
      <MainBody />
    </div>
  );
}

export default App
