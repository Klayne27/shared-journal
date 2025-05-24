import { useDispatch, useSelector } from "react-redux";
import { signOutUser } from "./slices/authSlice";
import { useNavigate } from "react-router-dom";

function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await dispatch(signOutUser());
    navigate("/login", { replace: true });
  };

  const { user } = useSelector((state) => state.auth);

  const signedInUser = user.email?.split("@")[0];

  return (
    <div>
      <div className="p-6 border-b flex justify-between items-center">
        {/* change this depending on which tab user is in */}
        <h1>Shared Journal</h1>
        <div className="flex gap-4 items-center">
          <p>Hi, {signedInUser.slice(0, 1).toUpperCase() + signedInUser.slice(1)}</p>
          <button className="border px-2 py-1 rounded-full" onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export default Header;
