export type LeadPayload = Record<string, string>;

export type LeadFile = {
  name: string;
  type: string;
  size: number;
  bytes: Uint8Array;
};

const intentTitles: Record<string, string> = {
  kp: "КП с сайта",
  callback: "Обратный звонок",
  calc: "Точный расчёт",
  quiz: "Квиз / подбор",
  partner: "Проектировщик",
  docs: "Документация",
  consult: "Инженерная поддержка",
  reselect: "Переподбор аналогов",
};

const MAX_FILE_BYTES = 12 * 1024 * 1024;

function asBlobPart(bytes: Uint8Array): BlobPart {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy;
}

function leadTitle(data: LeadPayload) {
  const intent = intentTitles[data.intent] ?? "Заявка с сайта";
  const who = [data.name, data.company].filter(Boolean).join(", ");
  return who ? `[${intent}] ${who}` : `[${intent}]`;
}

function leadNote(data: LeadPayload, file?: LeadFile) {
  const lines = Object.entries(data)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`);
  if (file) lines.push(`file: ${file.name} (${file.size} байт)`);
  return lines.join("\n");
}

async function fetchText(url: string, init: RequestInit, timeoutMs: number) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: ctrl.signal });
    const text = await res.text();
    return { ok: res.ok, status: res.status, text };
  } finally {
    clearTimeout(t);
  }
}

async function postJson(url: string, body: unknown, headers: Record<string, string> = {}, timeoutMs = 15000) {
  return fetchText(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
    },
    timeoutMs,
  );
}

function amoHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

function parseLeadId(text: string): number | undefined {
  try {
    const parsed = JSON.parse(text) as unknown;
    if (Array.isArray(parsed)) {
      const first = parsed[0] as { id?: number } | undefined;
      return first?.id;
    }
    if (parsed && typeof parsed === "object") {
      const obj = parsed as { id?: number; _embedded?: { leads?: Array<{ id?: number }> } };
      return obj._embedded?.leads?.[0]?.id ?? obj.id;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

async function amoDriveUrl(sub: string, token: string): Promise<string | null> {
  const res = await fetchText(
    `https://${sub}.amocrm.ru/api/v4/account?with=drive_url`,
    { headers: amoHeaders(token) },
    10000,
  );
  if (!res.ok) return null;
  try {
    const parsed = JSON.parse(res.text) as { drive_url?: string };
    return parsed.drive_url || null;
  } catch {
    return null;
  }
}

async function amoUploadFile(sub: string, token: string, file: LeadFile) {
  const drive = await amoDriveUrl(sub, token);
  if (!drive) return { ok: false as const, error: "no drive_url" };

  const session = await postJson(
    `${drive.replace(/\/$/, "")}/v1.0/sessions`,
    {
      file_name: file.name,
      file_size: file.size,
      content_type: file.type || "application/octet-stream",
    },
    amoHeaders(token),
    15000,
  );
  if (!session.ok) return { ok: false as const, error: session.text.slice(0, 400) };

  const opened = JSON.parse(session.text) as { upload_url?: string; max_part_size?: number };
  let uploadUrl = opened.upload_url;
  const partSize = Math.max(256 * 1024, opened.max_part_size ?? 5 * 1024 * 1024);
  if (!uploadUrl) return { ok: false as const, error: "no upload_url" };

  let offset = 0;
  let last = { ok: false, status: 0, text: "" };
  while (offset < file.bytes.length) {
    const chunk = file.bytes.subarray(offset, Math.min(offset + partSize, file.bytes.length));
    last = await fetchText(
      uploadUrl,
      {
        method: "POST",
        headers: {
          ...amoHeaders(token),
          "Content-Type": "application/octet-stream",
        },
        body: asBlobPart(chunk),
      },
      45000,
    );
    if (!last.ok) return { ok: false as const, error: last.text.slice(0, 400) };
    offset += chunk.length;
    try {
      const part = JSON.parse(last.text) as { next_url?: string; uuid?: string; version_uuid?: string };
      if (part.uuid) {
        return { ok: true as const, uuid: part.uuid, version_uuid: part.version_uuid, name: file.name };
      }
      if (part.next_url) uploadUrl = part.next_url;
    } catch {
      return { ok: false as const, error: "bad upload response" };
    }
  }

  try {
    const part = JSON.parse(last.text) as { uuid?: string; version_uuid?: string };
    if (part.uuid) return { ok: true as const, uuid: part.uuid, version_uuid: part.version_uuid, name: file.name };
  } catch {
    /* fallthrough */
  }
  return { ok: false as const, error: "upload incomplete" };
}

async function attachAmoFile(sub: string, token: string, leadId: number, uploaded: { uuid: string; version_uuid?: string; name: string }) {
  await fetchText(
    `https://${sub}.amocrm.ru/api/v4/leads/${leadId}/files`,
    {
      method: "PUT",
      headers: { ...amoHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify([{ file_uuid: uploaded.uuid }]),
    },
    15000,
  );
  await postJson(
    `https://${sub}.amocrm.ru/api/v4/leads/notes`,
    [
      {
        entity_id: leadId,
        note_type: "attachment",
        params: {
          file_uuid: uploaded.uuid,
          ...(uploaded.version_uuid ? { version_uuid: uploaded.version_uuid } : {}),
          file_name: uploaded.name,
        },
      },
    ],
    amoHeaders(token),
  );
}

async function sendAmo(data: LeadPayload, file?: LeadFile) {
  const sub = process.env.AMOCRM_SUBDOMAIN;
  const token = process.env.AMOCRM_ACCESS_TOKEN;
  if (!sub || !token) return { skipped: true as const };

  const pipelineId = Number(process.env.AMOCRM_PIPELINE_ID || 0);
  const statusId = Number(process.env.AMOCRM_STATUS_ID || 0);
  const contactFields = [
    data.phone
      ? { field_code: "PHONE", values: [{ value: data.phone, enum_code: "WORK" }] }
      : null,
    data.email
      ? { field_code: "EMAIL", values: [{ value: data.email, enum_code: "WORK" }] }
      : null,
  ].filter((field): field is NonNullable<typeof field> => Boolean(field));

  const body = [
    {
      name: leadTitle(data),
      ...(pipelineId ? { pipeline_id: pipelineId } : {}),
      ...(statusId ? { status_id: statusId } : {}),
      _embedded: {
        contacts: [
          {
            name: data.name || data.company || "Заявка с сайта",
            ...(contactFields.length ? { custom_fields_values: contactFields } : {}),
          },
        ],
      },
    },
  ];

  const created = await postJson(`https://${sub}.amocrm.ru/api/v4/leads/complex`, body, amoHeaders(token));
  const id = created.ok ? parseLeadId(created.text) : undefined;

  if (id) {
    await postJson(
      `https://${sub}.amocrm.ru/api/v4/leads/notes`,
      [
        {
          entity_id: id,
          note_type: "common",
          params: { text: leadNote(data, file) },
        },
      ],
      amoHeaders(token),
    );

    if (file) {
      const uploaded = await amoUploadFile(sub, token, file);
      if (uploaded.ok) {
        await attachAmoFile(sub, token, id, uploaded);
      } else {
        await postJson(
          `https://${sub}.amocrm.ru/api/v4/leads/notes`,
          [
            {
              entity_id: id,
              note_type: "common",
              params: { text: `Файл «${file.name}» не загрузился в amoCRM: ${uploaded.error}` },
            },
          ],
          amoHeaders(token),
        );
      }
    }
  }

  return created;
}

async function sendWebhook(data: LeadPayload, file?: LeadFile) {
  const url = process.env.CRM_WEBHOOK_URL;
  if (!url) return { skipped: true as const };

  if (!file) {
    return postJson(url, {
      source: "prosvet-site",
      title: leadTitle(data),
      note: leadNote(data),
      ...data,
    });
  }

  const form = new FormData();
  form.set("source", "prosvet-site");
  form.set("title", leadTitle(data));
  form.set("note", leadNote(data, file));
  for (const [k, v] of Object.entries(data)) form.set(k, v);
  form.set("file_name", file.name);
  form.set("file", new Blob([asBlobPart(file.bytes)], { type: file.type || "application/octet-stream" }), file.name);
  return fetchText(url, { method: "POST", body: form }, 30000);
}

export function fileTooLarge(size: number) {
  return size > MAX_FILE_BYTES;
}

export async function dispatchLead(data: LeadPayload, file?: LeadFile) {
  const [amo, webhook] = await Promise.allSettled([sendAmo(data, file), sendWebhook(data, file)]);
  return {
    amo: amo.status === "fulfilled" ? amo.value : { ok: false, error: String(amo.reason) },
    webhook: webhook.status === "fulfilled" ? webhook.value : { ok: false, error: String(webhook.reason) },
  };
}
