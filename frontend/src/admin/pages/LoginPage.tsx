import { type FormEvent, useRef, useState } from "react";
import { Navigate, useSearchParams } from "react-router";

import { ApiError } from "../../api/client";
import { Icon } from "../../components/Icon";
import { useToast } from "../../components/toast/context";
import { pulse } from "../../lib/useBump";
import { useLogin, useSession } from "../api/auth";
import styles from "./LoginPage.module.css";

type Errors = { email?: string; password?: string };

function check(email: string, password: string): Errors {
  const errors: Errors = {};
  if (!email.trim()) errors.email = "البريد الإلكتروني مطلوب";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "صيغة البريد مش صحيحة، مثال: name@example.com";
  if (!password) errors.password = "كلمة السر مطلوبة";
  return errors;
}

/** The owner's sign-in: the brand on one side, the form on the other. */
export function LoginPage() {
  const session = useSession();
  const login = useLogin();
  const toast = useToast();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [tried, setTried] = useState(false);
  const [shakes, setShakes] = useState(0);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const next = params.get("next")?.startsWith("/admin") ? params.get("next")! : "/admin";
  if (session.data?.user) return <Navigate to={next} replace />;

  const errors = tried ? check(email, password) : {};
  const refused = login.error instanceof ApiError ? login.error.status : null;
  const summary =
    errors.email || errors.password
      ? "فيه بيانات ناقصة أو مش صحيحة، موضحة تحت كل خانة."
      : refused === 401
        ? "البريد أو كلمة السر مش صح."
        : refused === 429
          ? "محاولات كتير ورا بعض. استني دقيقة وجربي تاني."
          : login.isError
            ? "حصلت مشكلة في الاتصال. جربي تاني."
            : "";

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (login.isPending) return;
    const found = check(email, password);
    if (found.email || found.password) {
      setTried(true);
      setShakes(shakes + 1);
      (found.email ? emailRef : passwordRef).current?.focus();
      return;
    }
    login.mutate(
      { email: email.trim(), password, remember },
      {
        onError: () => {
          setShakes((n) => n + 1);
          setTried(false); // the emptied password isn't a mistake to point at
          setPassword("");
          passwordRef.current?.focus();
        },
      },
    );
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <img src="/logo.svg" width={126} height={180} alt="" className={styles.logo} />
          <div className={styles.names}>
            <span className={styles.name}>مريمة</span>
            <span lang="en" className={styles.latin}>
              Maryema
            </span>
          </div>
          <p>لوحة تحكم المتجر: المنتجات والأقسام وإعدادات الطلب على واتساب في مكان واحد.</p>
        </div>

        <form className={styles.form} onSubmit={submit} noValidate>
          <div className={styles.heading}>
            <h1>تسجيل الدخول</h1>
            <p>الدخول متاح لحساب الإدارة بس.</p>
          </div>

          {summary && (
            <div role="alert" className={styles.summary} style={{ animation: pulse(shakes, "shake") }}>
              <Icon name="alert" size={18} />
              {summary}
            </div>
          )}

          <div className={styles.field}>
            <label htmlFor="adm-email">البريد الإلكتروني</label>
            <input
              ref={emailRef}
              id="adm-email"
              type="email"
              dir="ltr"
              className={styles.email}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              placeholder="name@example.com"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "adm-email-e" : undefined}
            />
            {errors.email && (
              <span id="adm-email-e" className={styles.error}>
                {errors.email}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="adm-pw">كلمة السر</label>
            <div className={styles.password}>
              <input
                ref={passwordRef}
                id="adm-pw"
                type={show ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? "adm-pw-e" : undefined}
              />
              <button
                type="button"
                className="mry-press"
                onClick={() => setShow(!show)}
                aria-label={show ? "إخفاء كلمة السر" : "إظهار كلمة السر"}
                aria-pressed={show}
              >
                <Icon name={show ? "eyeOff" : "eye"} size={20} />
              </button>
            </div>
            {errors.password && (
              <span id="adm-pw-e" className={styles.error}>
                {errors.password}
              </span>
            )}
          </div>

          <div className={styles.row}>
            <label className={styles.remember}>
              <input type="checkbox" checked={remember} onChange={() => setRemember(!remember)} />
              افتكرني على الجهاز ده
            </label>
            <button
              type="button"
              className={`mry-link ${styles.forgot}`}
              onClick={() => toast({ text: "لتغيير كلمة السر، كلمي المسؤول عن الموقع." })}
            >
              نسيت كلمة السر؟
            </button>
          </div>

          <button type="submit" className={`mry-press ${styles.submit}`} aria-busy={login.isPending}>
            {login.isPending && <span aria-hidden="true" className={styles.spinner} />}
            {login.isPending ? "بيتم الدخول..." : "دخول"}
          </button>
        </form>
      </div>
    </div>
  );
}
