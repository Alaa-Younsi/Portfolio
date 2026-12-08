import { type FormEvent, type ReactNode, useId, useMemo, useRef, useState } from "react";
import {
  BUDGET_BOUNDS,
  budgetId,
  budgetLabel,
  COPY,
  CURRENCIES,
  type Currency,
  type Lang,
  NOTE_MAX,
  type OfferId,
  SLOT_HOURS,
  type SlotHour,
} from "@/data/brief";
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
import { ChoiceGroup } from "./ChoiceGroup";
import { WhatsAppButton } from "./WhatsAppButton";

type Field = "name" | "phone" | "budget" | "slot" | "note";
type Status = "idle" | "sending" | "sent" | "server" | "network";

const FIELD_ORDER: readonly Field[] = ["name", "phone", "budget", "note", "slot"];

const LABEL = "mb-2 block text-xs opacity-80 sm:text-sm";
const INPUT =
  "w-full rounded-none border bg-black/70 px-3 py-3 text-base text-fg outline-none transition-colors duration-200 placeholder:text-white/35 focus:border-line sm:px-4";
const ERROR = "mt-2 text-xs text-glitch-b sm:text-sm";

/** Same rules as the server, so the visitor hears about mistakes before sending. */
function phoneLooksValid(raw: string): boolean {
  const digits = raw.replace(/[\s\-().]/g, "").replace(/^00/, "+");
  return /^0[5-7]\d{8}$/.test(digits) || /^\+?[1-9]\d{7,14}$/.test(digits);
}

type BriefFormProps = {
  lang: Lang;
  offer: OfferId;
};

export function BriefForm({ lang, offer }: BriefFormProps) {
  const copy = COPY[lang];
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef(Date.now());
  const [days] = useState(() => bookableDays(new Date()));
  const timeZone = useMemo(visitorTimeZone, []);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [currency, setCurrency] = useState<Currency>("dzd");
  const [tier, setTier] = useState<number | null>(null);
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
    if (tier === null) found.add("budget");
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
    if (found.size > 0 || tier === null || !date || hour === null) {
      focusFirstError(found);
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          offer,
          name: name.trim(),
          phone: phone.trim(),
          budget: budgetId(currency, tier),
          note: note.trim(),
          date,
          hour,
          timeZone,
          website: honeypot,
          startedAt: startedAt.current,
        }),
      });

      if (response.ok) {
        setStatus("sent");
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

  if (status === "sent" && instant) {
    return (
      <div role="status" className="animate-summon py-4 text-center sm:py-8">
        <p aria-hidden="true" className="text-3xl">
          ✓
        </p>
        <h3 className="mt-4 font-display text-[clamp(1.2rem,3vw,1.8rem)] font-bold">
          <span className="glitch" data-text={copy.successTitle}>
            {copy.successTitle}
          </span>
        </h3>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed opacity-90 sm:text-base">
          {copy.successBody(name.trim().split(" ")[0] ?? name, slotSummary(lang, instant))}
        </p>
        <div className="mx-auto mt-8 max-w-md">
          <WhatsAppButton label={copy.whatsappCta} message={copy.whatsappMessage(offerLabel)} />
        </div>
      </div>
    );
  }

  const showsLocalZone = instant
    ? !sameAsAlgiers(instant)
    : days[0]
      ? !sameAsAlgiers(slotInstant(days[0], 12))
      : false;
  const errorId = (field: Field) => `${id}-${field}-error`;
  const errorText = (field: Field, message: string): ReactNode =>
    errors.has(field) ? (
      <p id={errorId(field)} className={ERROR}>
        {message}
      </p>
    ) : null;

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="space-y-7 sm:space-y-9">
      {/* Honeypot: invisible to people and to assistive tech, irresistible to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </label>
      </div>

      <div className="grid gap-7 sm:grid-cols-2 sm:gap-5">
        <div data-field="name">
          <label htmlFor={`${id}-name`} className={LABEL}>
            {copy.fields.name}
          </label>
          <input
            id={`${id}-name`}
            name="name"
            type="text"
            autoComplete="name"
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
            className={`${INPUT} ${errors.has("name") ? "border-glitch-b" : "border-white/50"}`}
          />
          {errorText("name", copy.errors.name)}
        </div>

        <div data-field="phone">
          <label htmlFor={`${id}-phone`} className={LABEL}>
            {copy.fields.phone}
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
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
            aria-describedby={`${id}-phone-hint${errors.has("phone") ? ` ${errorId("phone")}` : ""}`}
            className={`${INPUT} rtl:text-right ${errors.has("phone") ? "border-glitch-b" : "border-white/50"}`}
          />
          <p id={`${id}-phone-hint`} className="mt-2 text-2xs opacity-60 sm:text-xs">
            {copy.fields.phoneHint}
          </p>
          {errorText("phone", copy.errors.phone)}
        </div>
      </div>

      <div data-field="budget">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <p id={`${id}-budget-label`} className="text-xs opacity-80 sm:text-sm">
            {copy.fields.budget}
          </p>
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
            className="flex"
            itemClassName="-ms-px min-w-[2.75rem] px-3 py-1.5 text-center text-xs"
          />
        </div>
        <ChoiceGroup
          name="budget"
          legend={copy.fields.budget}
          legendClassName="sr-only"
          value={tier === null ? null : String(tier)}
          onChange={(value) => {
            setTier(Number(value));
            clearError("budget");
          }}
          invalid={errors.has("budget")}
          describedBy={errors.has("budget") ? errorId("budget") : undefined}
          options={BUDGET_BOUNDS[currency].map((_, index) => ({
            value: String(index),
            className: index === BUDGET_BOUNDS[currency].length - 1 ? "sm:col-span-2" : "",
            label: (
              <span className="flex items-center justify-between gap-3">
                <span dir="auto">{budgetLabel(lang, currency, index)}</span>
                <span aria-hidden="true" className="flex shrink-0 gap-[3px]">
                  {BUDGET_BOUNDS[currency].map((__, bar) => (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: fixed-length meter
                      key={bar}
                      className={`h-2.5 w-1 bg-current ${bar <= index ? "opacity-90" : "opacity-20"}`}
                    />
                  ))}
                </span>
              </span>
            ),
          }))}
          className="grid gap-2 sm:grid-cols-2"
          itemClassName="px-3 py-3 text-sm sm:px-4"
        />
        {errorText("budget", copy.errors.budget)}
      </div>

      <div data-field="note">
        <label htmlFor={`${id}-note`} className={LABEL}>
          {copy.fields.note} <span className="opacity-60">({copy.fields.optional})</span>
        </label>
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
          className={`${INPUT} min-h-[7.5rem] resize-y leading-relaxed ${errors.has("note") ? "border-glitch-b" : "border-white/50"}`}
        />
        <p className="mt-1 text-end text-2xs tabular-nums opacity-50">
          {note.length} / {NOTE_MAX}
        </p>
        {errorText("note", copy.errors.note)}
      </div>

      <div data-field="slot">
        <p className="text-xs opacity-80 sm:text-sm">{copy.fields.meeting}</p>
        <p className="mt-1 text-2xs opacity-60 sm:text-xs">{copy.fields.meetingHint}</p>

        <ChoiceGroup
          name="day"
          legend={copy.fields.day}
          legendClassName="float-start mb-2 mt-5 w-full text-2xs uppercase tracking-widest opacity-60"
          value={date}
          onChange={(value) => {
            setDate(value);
            clearError("slot");
          }}
          invalid={errors.has("slot") && !date}
          describedBy={errors.has("slot") ? errorId("slot") : undefined}
          options={days.map((day) => {
            const parts = dayParts(lang, day);
            return {
              value: day,
              className: "w-[4.5rem] shrink-0 snap-start",
              label: (
                <>
                  <span className="text-2xs uppercase opacity-70">{parts.weekday}</span>
                  <span className="font-display text-lg font-bold leading-tight">{parts.day}</span>
                  <span className="text-2xs opacity-70">{parts.month}</span>
                </>
              ),
            };
          })}
          className="scrollbar-hide -mx-1 flex snap-x gap-2 overflow-x-auto overscroll-x-contain px-1 pb-1 [touch-action:pan-x_pan-y]"
          itemClassName="items-center px-1 py-2.5 text-center"
        />

        <ChoiceGroup
          name="hour"
          legend={copy.fields.time}
          legendClassName="float-start mb-2 mt-5 w-full text-2xs uppercase tracking-widest opacity-60"
          value={hour === null ? null : String(hour)}
          onChange={(value) => {
            setHour(Number(value) as SlotHour);
            clearError("slot");
          }}
          invalid={errors.has("slot") && hour === null}
          describedBy={errors.has("slot") ? errorId("slot") : undefined}
          options={SLOT_HOURS.map((slot) => {
            const at = slotInstant(date ?? days[0] ?? "2000-01-01", slot);
            const shifted = !sameAsAlgiers(at);
            return {
              value: String(slot),
              label: (
                <>
                  <span dir="ltr" className="text-sm tabular-nums">
                    {localTime(lang, at)}
                  </span>
                  {shifted && (
                    <span className="mt-0.5 text-[0.6rem] leading-tight opacity-60">
                      {copy.fields.algiersTime(algiersTime(lang, slot))}
                    </span>
                  )}
                </>
              ),
            };
          })}
          className="grid grid-cols-4 gap-2 sm:grid-cols-8"
          itemClassName="items-center px-1 py-2.5 text-center"
        />
        {showsLocalZone && timeZone && (
          <p className="mt-3 text-2xs opacity-60 sm:text-xs">
            {copy.fields.timeZoneNote(timeZone.replace(/_/g, " "))}
          </p>
        )}
        {errorText("slot", copy.errors.slot)}
      </div>

      <div className="space-y-3 pt-2">
        {(status === "server" || status === "network") && (
          <p role="alert" className="text-center text-xs text-glitch-b sm:text-sm">
            {status === "server" ? copy.errors.server : copy.errors.network}
          </p>
        )}
        <button
          type="submit"
          disabled={status === "sending"}
          aria-busy={status === "sending"}
          className="flex w-full items-center justify-center gap-3 border border-line bg-fg px-6 py-4 font-display text-sm font-bold text-bg transition-opacity duration-200 hover:opacity-85 disabled:cursor-wait disabled:opacity-70 sm:text-base"
        >
          {status === "sending" ? (
            <span>
              {copy.sending}
              <span aria-hidden="true" className="caret" />
            </span>
          ) : (
            <>
              <span className="glitch" data-text={copy.submit}>
                {copy.submit}
              </span>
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
