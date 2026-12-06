import { Navigate, Outlet, useLocation } from "react-router";

import { Message } from "../../components/Message";
import { useSession } from "../api/auth";
import styles from "./AdminLayout.module.css";
import { Sidebar } from "./Sidebar";

/** The signed-in admin: the sidebar beside the page. Signed out (or signed
 * out by a 401 anywhere), it sends the owner to sign in and back here after. */
export function AdminLayout() {
  const session = useSession();
  const location = useLocation();

  if (session.isPending) return <div className={styles.wait} role="status" aria-label="بيتحمل" />;
  if (session.isError)
    return (
      <Message
        title="مقدرناش نوصل للمتجر"
        sub="اتأكدي من الإنترنت وجربي تاني."
        action={{ label: "جربي تاني", onClick: () => void session.refetch() }}
      />
    );
  if (!session.data.user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/admin/login?next=${next}`} replace />;
  }

  return (
    <div className={styles.shell}>
      <Sidebar owner={session.data.user} />
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
