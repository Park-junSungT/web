"use server";

import type { PreorderState } from "@/lib/preorder";

/*
 * Deliberately permissive: this is demand validation, not account creation.
 * The goal is to reject obvious typos without bouncing a real address.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Records a pre-order signup.
 *
 * Set `PREORDER_WEBHOOK_URL` to forward submissions to a form backend, sheet,
 * or CRM. Without it the address is only logged, which keeps local
 * development from posting anywhere.
 */
async function record(email: string) {
  const endpoint = process.env.PREORDER_WEBHOOK_URL;

  if (!endpoint) {
    console.info("[dodream] preorder signup (not forwarded):", email);
    return;
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, submittedAt: new Date().toISOString() }),
  });

  if (!response.ok) {
    throw new Error(`webhook responded ${response.status}`);
  }
}

export async function submitPreorder(
  _prevState: PreorderState,
  formData: FormData,
): Promise<PreorderState> {
  // Honeypot. Real users never see this field, so anything in it is a bot —
  // answer with the success state rather than telling it why it failed.
  if (typeof formData.get("company") === "string" && formData.get("company")) {
    return { status: "success", email: "" };
  }

  const email = String(formData.get("email") ?? "").trim();
  const consented = formData.get("consent") === "on";

  if (!email) {
    return { status: "error", message: "이메일 주소를 입력해 주세요." };
  }

  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return {
      status: "error",
      message: "이메일 주소를 다시 확인해 주세요. 예: name@example.com",
    };
  }

  if (!consented) {
    return {
      status: "error",
      message: "개인정보 수집 및 이용에 동의해 주세요.",
    };
  }

  try {
    await record(email);
  } catch (error) {
    console.error("[dodream] preorder signup failed", error);
    return {
      status: "error",
      message:
        "일시적인 오류로 신청이 저장되지 않았습니다. 잠시 후 다시 시도해 주세요.",
    };
  }

  return { status: "success", email };
}
