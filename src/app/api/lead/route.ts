import { NextResponse } from "next/server";
import { dispatchLead, fileTooLarge, type LeadFile, type LeadPayload } from "@/lib/crm";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const FIELD_MAX = 2000;
const ALLOWED_FIELDS = new Set([
  "name",
  "phone",
  "email",
  "company",
  "objectType",
  "task",
  "message",
  "intent",
  "source",
  "pd_consent",
  "projectsPerMonth",
  "geo",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "yclid",
  "ysclid",
  "ym_uid",
  "referrer",
  "landing",
  "service",
  "sku",
  "product",
  "brand",
  "series",
  "project",
  "solution",
  "mode",
  "role",
  "design",
  "need",
  "file",
]);

const ALLOWED_FILE_EXT = new Set(["pdf", "doc", "docx", "xls", "xlsx", "dwg", "zip", "jpg", "jpeg", "png", "txt", "csv"]);

function safeName(name: string) {
  return name.replace(/[/\\]/g, "_").replace(/[^\w.\-а-яёА-ЯЁ ()]+/gi, "_").slice(0, 180) || "file";
}

function clip(value: string) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, FIELD_MAX);
}

function validPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

function allowedFile(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return ALLOWED_FILE_EXT.has(ext);
}

export async function POST(req: Request) {
  const limited = rateLimit(`lead:${clientIp(req)}`, 8, 10 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ ok: false }, { status: 429, headers: { "Retry-After": String(limited.retryAfter ?? 60) } });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const payload: LeadPayload = {};
  let upload: File | undefined;

  for (const [key, value] of form.entries()) {
    if (typeof value === "string") {
      if (key === "website") {
        if (value) return NextResponse.json({ ok: true });
        continue;
      }
      if (!ALLOWED_FIELDS.has(key)) continue;
      payload[key] = clip(value);
      continue;
    }
    if (value.size > 0) upload = value;
  }

  if (!payload.name || !payload.phone || !validPhone(payload.phone) || payload.pd_consent !== "on") {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  let file: LeadFile | undefined;
  if (upload) {
    const name = safeName(upload.name);
    if (!allowedFile(name) || fileTooLarge(upload.size)) {
      payload.file = `${name} (не принят)`;
    } else {
      const bytes = new Uint8Array(await upload.arrayBuffer());
      file = {
        name,
        type: upload.type || "application/octet-stream",
        size: bytes.byteLength,
        bytes,
      };
      payload.file = file.name;
    }
  }

  console.info("[lead]", { ...payload, file: file ? `${file.name} ${file.size}b` : payload.file });

  try {
    const result = await dispatchLead(payload, file);
    console.info("[lead:crm]", { amo: "ok" in result.amo ? result.amo.ok : result.amo, webhook: "ok" in result.webhook ? result.webhook.ok : result.webhook });
  } catch (error) {
    console.error("[lead:crm-error]");
    void error;
  }

  return NextResponse.json({ ok: true });
}
