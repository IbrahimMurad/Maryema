import { useLocation, useNavigate } from "react-router";

/** Back to where the shopper came from, or home when she landed here directly. */
export function useBack(): () => void {
  const navigate = useNavigate();
  const location = useLocation();
  return () => (location.key === "default" ? navigate("/", { replace: true }) : navigate(-1));
}
