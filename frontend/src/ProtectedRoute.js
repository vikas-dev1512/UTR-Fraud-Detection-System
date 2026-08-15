import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRole }) {

  const role = localStorage.getItem("role");
const token = localStorage.getItem("token");

if (!token) {
  return <Navigate to="/" />;
}
  if (!role) {
    return <Navigate to="/" />;
  }

  if (role !== allowedRole) {
    return <Navigate to="/" />;
  }

  return children;
}

export default ProtectedRoute;