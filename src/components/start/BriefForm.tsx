import { type FormEvent, type ReactNode, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  BOOKING_WINDOW_DAYS,
  BUDGET_DIGITS,
  BUDGET_EXAMPLE,
  COPY,
  CURRENCIES,
  type Currency,
  groupDigits,
  type Lang,
  NOTE_MAX,
  type OfferId,
  SLOT_HOURS,
  type SlotHour,
} from "@/data/brief";
import { useHydrated } from "@/hooks/useHydrated";
import {
  algiersTime,
  bookableDays,
  dayParts,
  localTime,
  sameAsAlgiers,
  slotInstant,
  slotSummary,
  visitorTimeZone,
} from "@/lib/booking";
import { startPixel, trackPixel } from "@/lib/pixel";
import { ChoiceGroup } from "./ChoiceGroup";
import { TURNSTILE_ENABLED, Turnstile, type TurnstileHandle } from "./Turnstile";
import { WhatsAppButton } from "./WhatsAppButton";

type Field = "name" | "phone" | "budget" | "slot" | "note";
type Status = "idle" | "sending" | "sent" | "server" | "network" | "captcha";

const FIELD_ORDER: readonly Field[] = ["name", "phone", "budget", "note", "slot"];

/** Same boxes as the real choices, empty: shown until the visitor's dates are known. */
const blank = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, index) => ({
    value: `${prefix}-${index}`,
    label: <span aria-hidden="true">&nbsp;</span>,
  }));
const BLANK_DAYS = blank("day", BOOKING_WINDOW_DAYS);
const BLANK_HOURS = blank("hour", SLOT_HOURS.length);

const INPUT =
  "block w-full rounded-none border bg-black px-4 py-3.5 text-base text-fg outline-none transition-colors duration-200 placeholder:text-white/35 focus:border-line";
const SUBLABEL = "mb-2.5 text-2xs uppercase tracking-widest opacity-60";

type QuestionProps = {
  field: Field;
  /** id of the control the label points at; omit for groups of choices. */
  htmlFor?: string;
  label: ReactNode;
  hint?: ReactNode;
  aside?: ReactNode;
  error: string | null;
  errorId: string;
  children: ReactNode;
};

/** One question of the form: a clear label, an optional hint, the answer, the error. */
function Question({ field, htmlFor, label, hint, aside, error, errorId, children }: QuestionProps) {
  const Label = htmlFor ? "label" : "p";
  return (
    <div data-field={field}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div>
          <Label {...(htmlFor ? { htmlFor } : {})} className="block text-sm font-semibold">
            {label}
          </Label>
          {hint && <p className="mt-1 text-xs leading-relaxed opacity-60">{hint}</p>}
        </div>
        {aside}
      </div>
      {children}
      {error && (
        <p id={errorId} className="mt-2.5 text-sm text-glitch-b">
          {error}
        </p>
      )}
    </div>
  );
}

/** Same rules as the server, so the visitor hears about mistakes before sending. */
function phoneLooksValid(raw: string): boolean {
  const digits = raw.replace(/[\s\-().]/g, "").replace(/^00/, "+");
  return /^0[5-7]\d{8}$/.test(digits) || /^\+?[1-9]\d{7,14}$/.test(digits);
}

type BriefFormProps = {
  lang: Lang;
  offer: OfferId;
  /** Whether Meta may measure this lead (browser pixel and the server's copy). */
  adConsent: boolean;
};

export function BriefForm({ lang, offer, adConsent }: BriefFormProps) {
  const copy = COPY[lang];
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const startedAt = useRef(performance.now());
  const turnstile = useRef<TurnstileHandle>(null);
  // Dates and times depend on the visitor's clock and time zone, which the
  // prebuilt HTML can't know: until React attaches, the grids hold blank boxes.
  const hydrated = useHydrated();
  const days = useMemo(() => (hydrated ? bookableDays(new Date()) : []), [hydrated]);
  const timeZone = useMemo(() => (hydrated ? visitorTimeZone() : null), [hydrated]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [currency, setCurrency] = useState<Currency>("dzd");
  /** The budget as typed, digits only; shown grouped (250 000). */
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState<string | null>(null);
  const [hour, setHour] = useState<SlotHour | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<ReadonlySet<Field>>(new Set());
  const [status, setStatus] = useState<Status>("idle");

  const clearError = (field: Field) =>
    setErrors((current) => {
      if (!current.has(field)) return current;
      const next = new Set(current);
      next.delete(field);
      return next;
    });

  const validate = (): Set<Field> => {
    const found = new Set<Field>();
    if (name.trim().length < 2) found.add("name");
    if (!phoneLooksValid(phone)) found.add("phone");
    if (!(Number(amount) > 0)) found.add("budget");
    if (note.length > NOTE_MAX) found.add("note");
    if (!date || hour === null) found.add("slot");
    return found;
  };

  const focusFirstError = (found: ReadonlySet<Field>) => {
    const first = FIELD_ORDER.find((field) => found.has(field));
    const target = first && formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;

    const found = validate();
    setErrors(found);
    if (found.size > 0 || !date || hour === null) {
      focusFirstError(found);
      return;
    }

    setStatus("sending");
    // Shared by the browser pixel and the server's copy of this Lead, so Meta counts it once.
    const eventId = crypto.randomUUID();
    try {
      const captcha = TURNSTILE_ENABLED ? ((await turnstile.current?.waitToken(6000)) ?? "") : "";
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          offer,
          name: name.trim(),
          phone: phone.trim(),
          currency,
          amount: Number(amount),
          note: note.trim(),
          date,
          hour,
          timeZone,
          hp: honeypot,
          elapsed: Math.round(performance.now() - startedAt.current),
          eventId,
          adConsent,
          turnstile: captcha,
        }),
      });

      if (response.ok) {
        setStatus("sent");
        // Consented but sent before the pixel's idle start: start it now (it
        // queues the event until Meta's script arrives).
        if (adConsent) startPixel();
        trackPixel(
          "Lead",
          { content_category: offer, content_name: COPY.en.offers[offer].label },
          eventId,
        );
        return;
      }
      if (response.status === 403 && TURNSTILE_ENABLED) {
        turnstile.current?.reset();
        setStatus("captcha");
        return;
      }
      if (response.status === 400) {
        const body = (await response.json().catch(() => null)) as { fields?: string[] } | null;
        const fields = new Set(
          (body?.fields ?? []).filter((field): field is Field =>
            (FIELD_ORDER as readonly string[]).includes(field),
          ),
        );
        if (fields.size > 0) {
          setErrors(fields);
          setStatus("idle");
          focusFirstError(fields);
          return;
        }
      }
      setStatus("server");
    } catch {
      setStatus("network");
    }
  };

  const offerLabel = copy.offers[offer].label;
  const instant = date && hour !== null ? slotInstant(date, hour) : null;

  // The confirmation replaces a tall form: bring it into view.
  useEffect(() => {
    if (status === "sent") doneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [status]);

  // Labels only change with the language (and the chosen day, for times):
  // keystrokes in the text fields must not re-format 25 dates.
  const dayOptions = useMemo(
    () =>
      days.length === 0
        ? BLANK_DAYS
        : days.map((day) => {
            const parts = dayParts(lang, day);
            return {
              value: day,
              label: (
                <>
                  <span className="text-2xs uppercase opacity-70">{parts.weekday}</span>
                  <span className="font-display text-xl font-bold leading-tight">{parts.day}</span>
                  <span className="text-2xs opacity-70">{parts.month}</span>
                </>
              ),
            };
          }),
    [days, lang],
  );

  const hourOptions = useMemo(
    () =>
      days.length === 0
        ? BLANK_HOURS
        : SLOT_HOURS.map((slot) => {
            const at = slotInstant(date ?? days[0] ?? "2000-01-01", slot);
            return {
              value: String(slot),
              label: (
                <>
                  <span dir="ltr" className="text-base tabular-nums">
                    {localTime(lang, at)}
                  </span>
                  {!sameAsAlgiers(at) && (
                    <span className="mt-0.5 text-[0.6rem] leading-tight opacity-60">
                      {COPY[lang].fields.algiersTime(algiersTime(lang, slot))}
                    </span>
                  )}
                </>
              ),
            };
          }),
    [date, days, lang],
  );

  if (status === "sent" && instant) {
    return (
      <div ref={doneRef} role="status" className="animate-summon py-6 text-center sm:py-8">
        <p aria-hidden="true" className="text-3xl">
          ✓
        </p>
        <h3 className="mt-4 font-display text-[clamp(1.3rem,3vw,1.8rem)] font-bold">
          <span className="glitch" data-text={copy.successTitle}>
            {copy.successTitle}
          </span>
        </h3>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed opacity-90">
          {copy.successBody(name.trim().split(" ")[0] ?? name, slotSummary(lang, instant))}
        </p>
        <div className="mx-auto mt-8 max-w-md">
          <WhatsAppButton label={copy.whatsappCta} message={copy.whatsappMessage(offerLabel)} />
        </div>
      </div>
    );
  }

  const zone = timeZone?.replace(/_/g, " ");
  const showsLocalZone = zone && days[0] && !sameAsAlgiers(slotInstant(days[0], 12));
  const errorId = (field: Field) => `${id}-${field}-error`;
  const errorFor = (field: Field): string | null => (errors.has(field) ? copy.errors[field] : null);
  const border = (field: Field) => (errors.has(field) ? "border-glitch-b" : "border-white/50");

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      className="relative space-y-11 sm:space-y-12"
    >
      {/* Honeypot: invisible to people and to assistive tech, irresistible to bots. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute start-0 top-0 h-px w-px overflow-hidden opacity-0"
      >
        <label>
          Leave empty
          <input
            type="text"
            name="hp_contact_ref"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </label>
      </div>

      <div className="space-y-11 sm:grid sm:grid-cols-2 sm:items-end sm:gap-6 sm:space-y-0">
        <Question
          field="name"
          htmlFor={`${id}-name`}
          label={copy.fields.name}
          error={errorFor("name")}
          errorId={errorId("name")}
        >
          <input
            id={`${id}-name`}
            name="name"
            type="text"
            autoComplete="name"
            enterKeyHint="next"
            maxLength={80}
            required
            placeholder={copy.fields.namePlaceholder}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearError("name");
            }}
            aria-invalid={errors.has("name")}
            aria-describedby={errors.has("name") ? errorId("name") : undefined}
            className={`${INPUT} ${border("name")}`}
          />
        </Question>

        <Question
          field="phone"
          htmlFor={`${id}-phone`}
          label={copy.fields.phone}
          hint={copy.fields.phoneHint}
          error={errorFor("phone")}
          errorId={errorId("phone")}
        >
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            enterKeyHint="done"
            dir="ltr"
            maxLength={24}
            required
            placeholder="+213 6 00 00 00 00"
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value);
              clearError("phone");
            }}
            aria-invalid={errors.has("phone")}
            aria-describedby={errors.has("phone") ? errorId("phone") : undefined}
            className={`${INPUT} rtl:text-right ${border("phone")}`}
          />
        </Question>
      </div>

      <Question
        field="budget"
        htmlFor={`${id}-budget`}
        label={copy.fields.budget}
        hint={copy.fields.budgetHint}
        error={errorFor("budget")}
        errorId={errorId("budget")}
        aside={
          <ChoiceGroup
            name="currency"
            legend={copy.fields.currency}
            legendClassName="sr-only"
            value={currency}
            onChange={setCurrency}
            options={CURRENCIES.map((value) => ({
              value,
              label: copy.fields.currencies[value],
            }))}
            className="flex shrink-0"
            itemClassName="-ms-px min-w-[2.75rem] px-2.5 py-2 text-center text-xs"
          />
        }
      >
        <div dir="ltr" className="relative">
          <input
            id={`${id}-budget`}
            name="budget"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            enterKeyHint="next"
            required
            placeholder={groupDigits(lang, String(BUDGET_EXAMPLE[currency]))}
            value={groupDigits(lang, amount)}
            onChange={(event) => {
              // Keep digits only: separators are added back for display.
              setAmount(
                event.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, BUDGET_DIGITS),
              );
              clearError("budget");
            }}
            aria-invalid={errors.has("budget")}
            aria-describedby={errors.has("budget") ? errorId("budget") : undefined}
            className={`${INPUT} pe-16 tabular-nums ${border("budget")}`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 end-0 flex items-center pe-4 text-sm opacity-60"
          >
            {copy.fields.currencies[currency]}
          </span>
        </div>
      </Question>

      <Question
        field="note"
        htmlFor={`${id}-note`}
        label={
          <>
            {copy.fields.note}{" "}
            <span className="font-normal opacity-60">({copy.fields.optional})</span>
          </>
        }
        error={errorFor("note")}
        errorId={errorId("note")}
      >
        <textarea
          id={`${id}-note`}
          name="note"
          rows={4}
          maxLength={NOTE_MAX}
          placeholder={copy.fields.notePlaceholder}
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
            clearError("note");
          }}
          aria-invalid={errors.has("note")}
          className={`${INPUT} min-h-[8rem] resize-y leading-relaxed ${border("note")}`}
        />
      </Question>

      <Question
        field="slot"
        label={copy.fields.meeting}
        hint={copy.fields.meetingHint}
        error={errorFor("slot")}
        errorId={errorId("slot")}
      >
        <ChoiceGroup
          name="day"
          legend={copy.fields.day}
          legendClassName={`${SUBLABEL} float-start w-full`}
          value={date}
          onChange={(value) => {
            setDate(value);
            clearError("slot");
          }}
          invalid={errors.has("slot") && !date}
          describedBy={errors.has("slot") ? errorId("slot") : undefined}
          options={dayOptions}
          className="grid grid-cols-4 gap-2.5 sm:grid-cols-7"
          itemClassName="min-h-[4.75rem] items-center text-center"
        />

        <div className="mt-6">
          <ChoiceGroup
            name="hour"
            legend={copy.fields.time}
            legendClassName={`${SUBLABEL} float-start w-full`}
            value={hour === null ? null : String(hour)}
            onChange={(value) => {
              setHour(Number(value) as SlotHour);
              clearError("slot");
            }}
            invalid={errors.has("slot") && hour === null}
            describedBy={errors.has("slot") ? errorId("slot") : undefined}
            options={hourOptions}
            className="grid grid-cols-4 gap-2.5 sm:grid-cols-8"
            itemClassName="min-h-[3.25rem] items-center px-1 text-center"
          />
        </div>
        {showsLocalZone && (
          <p className="mt-3 text-xs opacity-60">{copy.fields.timeZoneNote(zone)}</p>
        )}
      </Question>

      <div className="space-y-4">
        <Turnstile ref={turnstile} lang={lang} />
        {(status === "server" || status === "network" || status === "captcha") && (
          <p role="alert" className="text-center text-sm text-glitch-b">
            {status === "captcha"
              ? copy.errors.captcha
              : status === "server"
                ? copy.errors.server
                : copy.errors.network}
          </p>
        )}
        <button
          type="submit"
          disabled={status === "sending"}
          aria-busy={status === "sending"}
          className="flex min-h-[3.75rem] w-full items-center justify-center gap-3 border border-line bg-fg px-6 font-display text-base font-bold text-bg transition-opacity duration-200 hover:opacity-85 active:opacity-75 disabled:cursor-wait disabled:opacity-70"
        >
          {status === "sending" ? (
            <span>
              {copy.sending}
              <span aria-hidden="true" className="caret" />
            </span>
          ) : (
            <>
              <span>{copy.submit}</span>
              <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
                →
              </span>
            </>
          )}
        </button>
        <WhatsAppButton label={copy.whatsappCta} message={copy.whatsappMessage(offerLabel)} />
      </div>
    </form>
  );
}
