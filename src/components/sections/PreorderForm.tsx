"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

import { submitPreorder } from "@/app/actions";
import { PREORDER_INITIAL_STATE, type PreorderState } from "@/lib/preorder";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-warm-glow px-8 py-4 text-lg font-semibold text-ink-navy transition-colors hover:bg-[#ffc07d] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
    >
      {pending ? "신청 중…" : "사전예약 신청"}
    </button>
  );
}

function Confirmation({ state }: { state: Extract<PreorderState, { status: "success" }> }) {
  const headingRef = useRef<HTMLParagraphElement>(null);

  // The form is replaced by this panel, so focus has to be placed somewhere
  // deliberate or a keyboard user lands back at the top of the document.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="rounded-2xl border border-signal-teal/40 bg-signal-teal/10 p-8">
      <p
        ref={headingRef}
        tabIndex={-1}
        className="font-display text-2xl font-bold text-mist-white outline-none"
      >
        신청이 완료되었습니다
      </p>
      <p className="mt-4 text-lg leading-relaxed text-mist-white/85">
        {state.email ? (
          <>
            <span className="font-medium text-signal-teal">{state.email}</span>{" "}
            으로 출시 소식을 가장 먼저 보내드리겠습니다.
          </>
        ) : (
          "출시 소식을 가장 먼저 보내드리겠습니다."
        )}
      </p>
      <p className="mt-3 text-base leading-relaxed text-stone-grey">
        지금은 수요를 확인하는 단계입니다. 결제나 배송은 진행되지 않으며,
        준비가 되는 대로 안내드립니다.
      </p>
    </div>
  );
}

export function PreorderForm() {
  const [state, formAction] = useActionState(
    submitPreorder,
    PREORDER_INITIAL_STATE,
  );

  /*
   * React clears an uncontrolled form once its action resolves. On a
   * validation error that would wipe the address the visitor just typed and
   * the consent box they just ticked — asking them to redo the whole form to
   * fix one typo. Holding both in state keeps them across re-renders.
   */
  const [email, setEmail] = useState("");
  const [consented, setConsented] = useState(false);

  if (state.status === "success") {
    return <Confirmation state={state} />;
  }

  const errorId = state.status === "error" ? "preorder-error" : undefined;

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      <div className="flex flex-col gap-3">
        <label htmlFor="preorder-email" className="text-lg font-medium text-mist-white">
          이메일 주소
        </label>

        <input
          id="preorder-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          aria-describedby={errorId}
          aria-invalid={state.status === "error"}
          className="w-full rounded-xl border border-mist-white/25 bg-ink-navy/80 px-5 py-4 text-lg text-mist-white placeholder:text-stone-grey/70 focus-visible:border-warm-glow"
        />

        {/* Honeypot — hidden from everyone who is actually reading the page. */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute h-0 w-0 overflow-hidden opacity-0"
        />
      </div>

      <div className="flex items-start gap-3">
        <input
          id="preorder-consent"
          name="consent"
          type="checkbox"
          required
          checked={consented}
          onChange={(event) => setConsented(event.target.checked)}
          className="mt-1.5 h-5 w-5 shrink-0 accent-[#ffb05c]"
        />
        <label
          htmlFor="preorder-consent"
          className="text-base leading-relaxed text-mist-white/75"
        >
          출시 안내를 받기 위해 이메일 주소를 수집·이용하는 데 동의합니다.
          수집한 주소는 출시 안내 목적으로만 사용하고, 안내 후 또는 요청 시
          삭제합니다.
        </label>
      </div>

      {state.status === "error" ? (
        <p
          id="preorder-error"
          role="alert"
          className="rounded-xl border border-warm-glow/50 bg-warm-glow/10 px-5 py-4 text-lg text-mist-white"
        >
          {state.message}
        </p>
      ) : null}

      <SubmitButton />
    </form>
  );
}
