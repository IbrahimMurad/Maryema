import { useNavigate } from "react-router";

import { Message } from "../../components/Message";

export function AdminNotFound() {
  const navigate = useNavigate();
  return (
    <Message
      title="الصفحة دي مش موجودة"
      sub="يمكن الرابط اتغير. ارجعي للرئيسية وكملي من هناك."
      action={{ label: "الرئيسية", onClick: () => navigate("/admin") }}
    />
  );
}
