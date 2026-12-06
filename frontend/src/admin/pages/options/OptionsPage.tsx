import { Message } from "../../../components/Message";
import { useColors, useSizes } from "../../api/options";
import panel from "../../components/panel.module.css";
import { ColorsPanel } from "./ColorsPanel";
import styles from "./Options.module.css";
import { SizesPanel } from "./SizesPanel";

/** /admin/options: the colours and sizes every product's stock picks from. */
export function OptionsPage() {
  const colors = useColors();
  const sizes = useSizes();

  let body;
  if ((colors.isError && !colors.data) || (sizes.isError && !sizes.data))
    body = (
      <Message
        title="مقدرناش نجيب الألوان والمقاسات"
        sub="اتأكدي من الإنترنت وجربي تاني."
        action={{
          label: "جربي تاني",
          onClick: () => [colors, sizes].forEach((query) => query.isError && void query.refetch()),
        }}
      />
    );
  else if (!colors.data || !sizes.data)
    body = (
      <div role="status" aria-label="بيتحمل" className={styles.panels}>
        <div className={`mry-skel ${styles.colors}`} style={{ height: 420, borderRadius: 20 }} />
        <div className={`mry-skel ${styles.sizes}`} style={{ height: 420, borderRadius: 20 }} />
      </div>
    );
  else
    body = (
      <div className={styles.panels}>
        <ColorsPanel colors={colors.data} />
        <SizesPanel sizes={sizes.data} />
      </div>
    );

  return (
    <section aria-labelledby="adm-h-opts" className={`${panel.page} ${styles.page}`}>
      <div className={panel.head}>
        <div>
          <h1 id="adm-h-opts">الألوان والمقاسات</h1>
          <p>القوائم اللي بيتم الاختيار منها في كل منتج، وبتظهر للعميلة في الفلاتر.</p>
        </div>
      </div>
      {body}
    </section>
  );
}
