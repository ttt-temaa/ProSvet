import { NextResponse } from "next/server";
import { dispatchLead, fileTooLarge, type LeadFile, type LeadPayload } from "@/lib/crm";

export const runtime = "nodejs";
export const maxDuration = 60;

function safeName(name: string) {
  return name.replace(/[/\\]/g, "_").slice(0, 180) || "file";
}

export async function POST(req: Request) {
  const form = await req.formData();
  const payload: LeadPayload = {};
  let upload: File | undefined;

  for (const [key, value] of form.entries()) {
    if (typeof value === "string") {
      payload[key] = value;
      continue;
    }
    if (value.size > 0) upload = value;
  }

  if (payload.website) {
    return NextResponse.json({ ok: true });
  }

  let file: LeadFile | undefined;
  if (upload) {
    if (fileTooLarge(upload.size)) {
      payload.file = `${safeName(upload.name)} (не приложен: больше 12 МБ)`;
    } else {
      const bytes = new Uint8Array(await upload.arrayBuffer());
      file = {
        name: safeName(upload.name),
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
    console.info("[lead:crm]", result);
  } catch (error) {
    console.error("[lead:crm-error]", error);
  }

  return NextResponse.json({ ok: true });
}
