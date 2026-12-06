import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";

import { ApiError } from "../../../api/client";
import { Icon } from "../../../components/Icon";
import { useToast } from "../../../components/toast/context";
import { type SettingsErrors, type StoreSettings, useSaveSettings } from "../../api/settings";
import { ErrorSummary } from "../../components/ErrorSummary";
import { LeaveGuard } from "../../components/LeaveGuard";
import panel from "../../components/panel.module.css";
import { SaveBar } from "../../components/SaveBar";
import { plural } from "../../lib/arabic";
import { DeliveryCard } from "./DeliveryCard";
import { type Draft, type Errors, errorsOf, FIELD_IDS, type FieldKey, fromSettings, savedAt, serverErrors } from "./rules";
import styles from "./Settings.module.css";
import { SocialCard } from "./SocialCard";
import { StoreCard } from "./StoreCard";
import { WhatsAppCard } from "./WhatsAppCard";
import { WhatsAppPreview } from "./WhatsAppPreview";

/** The settings form, started from what the server has. */
export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const toast = useToast();
  const save = useSaveSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(() => fromSettings(settings));
  const [baseline, setBaseline] = useState(draft);
  const [updatedAt, setUpdatedAt] = useState(settings.updated_at);
  const [tried, setTried] = useState(false);
  const [fromServer, setFromServer] = useState<Errors>({});
  const [shakes, setShakes] = useState(0);
  const top = useRef<HTMLElement>(null);

  // The dashboard's "تعديل رقم واتساب" lands here on the number; drop the wish
  // from history so a reload doesn't do it again.
  const focus = (location.state as { focus?: string } | null)?.focus;
  useEffect(() => {
    if (!focus) return;
    if (focus === "whatsapp") document.getElementById(FIELD_IDS.whatsapp)?.focus();
    navigate(location.pathname, { replace: true, state: null });
  }, [focus, location.pathname, navigate]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  const errors = errorsOf(draft);
  const shown: Errors = tried ? { ...errors, ...fromServer } : {};
  const problems = (Object.keys(FIELD_IDS) as FieldKey[]).filter((key) => shown[key]);

  const set = (update: Partial<Draft>) => {
    setDraft((latest) => ({ ...latest, ...update }));
    setFromServer({});
  };

  // The summary sits under the title; on a phone the page starts with the nav.
  const refuse = () => {
    setTried(true);
    setShakes((count) => count + 1);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const submit = () => {
    if (save.isPending) return;
    if (Object.keys(errors).length) return refuse();
    const sent = draft;
    save.mutate(sent, {
      onSuccess: (saved) => {
        const next = fromSettings(saved); // trimmed, digits only
        setBaseline(next);
        setDraft((latest) => (latest === sent ? next : latest)); // keep typing done while it saved
        setUpdatedAt(saved.updated_at);
        setTried(false);
        toast({ text: "اتحفظت إعدادات المتجر" });
      },
      onError: (error) => {
        const body = error instanceof ApiError && error.status === 400 ? (error.body as { errors?: SettingsErrors }) : null;
        const mapped = body?.errors ? serverErrors(body.errors) : null;
        if (mapped) {
          setFromServer(mapped);
          refuse();
        } else {
          toast({ text: "مقدرناش نحفظ. اتأكدي من الإنترنت وجربي تاني." });
        }
      },
    });
  };

  const revert = () => {
    setDraft(baseline);
    setTried(false);
    setFromServer({});
    toast({ text: "رجعت الإعدادات لآخر حفظ" });
  };

  const props = { draft, set, errors: shown };
  return (
    <section ref={top} aria-labelledby="adm-h-set" className={panel.page}>
      <div className={panel.head}>
        <div>
          <h1 id="adm-h-set">إعدادات المتجر</h1>
          <p className={styles.saved}>
            <Icon name="clock" size={16} />
            {savedAt(updatedAt)}
          </p>
        </div>
      </div>

      <ErrorSummary
        title={`فيه ${plural(problems.length, "حاجة واحدة محتاجة تتظبط", "حاجتين محتاجين يتظبطوا", "حاجات محتاجة تتظبط", "حاجة محتاجة تتظبط")}`}
        items={problems.map((key) => ({ key, text: shown[key] ?? "", target: FIELD_IDS[key] }))}
        shakes={shakes}
      />

      <div className={styles.layout}>
        <div className={styles.main}>
          <StoreCard {...props} />
          <WhatsAppCard {...props} />
          <DeliveryCard {...props} />
          <SocialCard {...props} />
        </div>
        <WhatsAppPreview draft={draft} />
      </div>

      <SaveBar
        state={dirty ? { icon: "alert", text: "فيه تغييرات مش محفوظة", alert: true } : { icon: "check", text: "كل الإعدادات محفوظة" }}
        cancel={{ label: "تراجع", onClick: revert, disabled: !dirty }}
        save={{ label: "حفظ الإعدادات", onClick: submit, busy: save.isPending }}
      />
      <LeaveGuard when={dirty} body="التغييرات اللي اتعملت على الإعدادات هتضيع." />
    </section>
  );
}
