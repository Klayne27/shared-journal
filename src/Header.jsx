function Header() {
  return (
    <div>
      <div className="overflow-hidden p-6 border-b flex justify-between items-center">
        {/* change this depending on which tab user is in */}
        <h1>Shared Journal</h1>  
        <div className="flex gap-4">
          <p>Hi, Wayne</p>
          <button className="border px-2 py-1 rounded-full">Sign out</button>
        </div>
      </div>
    </div>
  );
}

export default Header;
