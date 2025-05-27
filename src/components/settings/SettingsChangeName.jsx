function SettingsChangeName({
  handleUpdateUsername,
  username,
  setUsername,
  isUpdatingUsername,
}) {
  return (
    <>
      <h3 className="text-2xl font-semibold mb-5 text-gray-700">Change Username</h3>
      <form onSubmit={handleUpdateUsername} className="space-y-5">
        <div>
          <label
            htmlFor="username"
            className="block text-base font-medium text-gray-700 mb-2"
          >
            Username
          </label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Who will you be today?"
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition duration-150 ease-in-out text-lg"
            required
            disabled={isUpdatingUsername}
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="cursor-pointer hover:scale-105 hover:bg-[#86c5ff] focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-red-300
                          active:scale-95 transition duration-150 text-text-dark px-3 py-1 rounded-full border-border hover:shadow-md
                        bg-[#a2d2ff] hover:text-text-dark flex items-center border disabled:opacity-60 disabled:cursor-not-allowed ease-in-out text-lg font-semibold shadow-md"
            disabled={isUpdatingUsername}
          >
            {isUpdatingUsername ? "Updating..." : "Update Username"}
          </button>
        </div>
      </form>
    </>
  );
}

export default SettingsChangeName;
