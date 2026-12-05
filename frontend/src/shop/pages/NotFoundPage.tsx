import { useNavigate } from "react-router";

import { Message } from "../../components/Message";
import { useLanguage } from "../../i18n/language";
import { Header } from "../layout/Header";

export function NotFoundPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  return (
    <>
      <Header variant="brand" />
      <main>
        <Message title={t.notFoundTitle} sub={t.notFoundSub} action={{ label: t.backHome, onClick: () => navigate("/") }} />
      </main>
    </>
  );
}
