import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-api-key, authorization, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json; charset=utf-8" };
type JsonObject = Record<string, unknown>;
function json(data: unknown, status = 200): Response { return new Response(JSON.stringify(data), { status, headers: corsHeaders }); }
function isObject(value: unknown): value is JsonObject { return value !== null && typeof value === "object" && !Array.isArray(value); }
function isRealDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number); const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}
function validDateField(body: JsonObject, key: string): boolean { const value = body[key]; return !Object.hasOwn(body, key) || value === null || value === "" || isRealDate(value); }
function validUrlField(body: JsonObject, key: string): boolean { const value = body[key]; return !Object.hasOwn(body, key) || value === null || value === "" || (typeof value === "string" && /^https:\/\//i.test(value)); }
function errorMessage(error: unknown): string { return error instanceof Error ? error.message : "予期しないエラーが発生しました"; }
function id(): string { return `muse-${Date.now()}-${crypto.randomUUID().replaceAll("-", "").slice(0, 10)}`; }
function ensureEventIds(rows: unknown[]): boolean {
  const used = new Set<string>();
  for (const company of rows) if (isObject(company) && isObject(company.boardExtra) && Array.isArray(company.boardExtra.events)) {
    for (const event of company.boardExtra.events) if (isObject(event) && typeof event.id === "string" && event.id.trim()) used.add(event.id);
  }
  let changed = false;
  for (const company of rows) if (isObject(company) && isObject(company.boardExtra) && Array.isArray(company.boardExtra.events)) {
    for (const event of company.boardExtra.events) if (isObject(event) && (typeof event.id !== "string" || !event.id.trim())) {
      let eventId = id(); while (used.has(eventId)) eventId = id();
      event.id = eventId; used.add(eventId); changed = true;
    }
  }
  return changed;
}
const companyHeaders = ["カテゴリ", "企業名", "企業規模", "東北拠点", "親会社", "主力事業", "開発領域", "募集職種", "勤務地", "採用URL"];
function companyValues(name: string, fields: Record<string, unknown> = {}): string[] {
  const values = companyHeaders.map(() => "");
  const put = (header: string, value: unknown) => { const i = companyHeaders.indexOf(header); if (typeof value === "string" && i >= 0) values[i] = value; };
  put("企業名", name); put("カテゴリ", fields.category); put("企業規模", fields.size); put("東北拠点", fields.tohoku); put("採用URL", fields.url);
  return values;
}
function companyResponse(company: JsonObject): JsonObject {
  const e = isObject(company.boardExtra) ? company.boardExtra : {};
  return {
    id: company.id, name: company.name, deletedAt: company.deletedAt, schedule: company.schedule,
    status: e.status, rank: e.rank, events: Array.isArray(e.events) ? e.events : [],
    preEventMemo: e.preEventMemo, mypage: e.mypage,
    scale: typeof company.size === "string" ? company.size : "",
    coreBusiness: typeof company.business === "string" ? company.business : "",
    recruitUrl: typeof company.url === "string" ? company.url : "",
    tohokuBase: typeof company.tohoku === "string" ? company.tohoku : "",
  };
}
const companyFieldMap = { scale: ["size", "企業規模"], coreBusiness: ["business", "主力事業"], recruitUrl: ["url", "採用URL"], tohokuBase: ["tohoku", "東北拠点"] } as const;
function setCompanyField(company: JsonObject, field: keyof typeof companyFieldMap, value: string): void {
  const [property, header] = companyFieldMap[field]; company[property] = value;
  const headers = Array.isArray(company.headers) ? company.headers : companyHeaders;
  const values = Array.isArray(company.values) ? [...company.values] : companyValues(String(company.name ?? ""));
  const index = headers.findIndex((h) => typeof h === "string" && h.includes(header));
  if (index >= 0) values[index] = value;
  company.headers = headers; company.values = values;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "POST リクエストを使用してください" }, 405);
  const apiKey = Deno.env.get("MUSE_API_KEY");
  if (!apiKey || req.headers.get("x-api-key") !== apiKey) return json({ error: "認証に失敗しました" }, 401);
  const targetUserId = Deno.env.get("TARGET_USER_ID"), supabaseUrl = Deno.env.get("SUPABASE_URL"), serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!targetUserId || !supabaseUrl || !serviceRoleKey) return json({ error: "サーバー設定が不足しています" }, 500);
  let body: JsonObject;
  try { const parsed: unknown = await req.json(); if (!isObject(parsed)) return json({ error: "JSON オブジェクトが必要です" }, 400); body = parsed; }
  catch { return json({ error: "JSON リクエストを解析できません" }, 400); }
  const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  async function read(store: "companies" | "todos" | "offers"): Promise<unknown[] | Response> {
    const { data, error } = await supabase.from("shukatsu_store").select("payload").eq("user_id", targetUserId).eq("store_key", store).maybeSingle();
    if (error) return json({ error: "データベースの読み取りに失敗しました" }, 500);
    if (!data || !Array.isArray(data.payload)) return [];
    return data.payload;
  }
  async function write(store: "companies" | "todos" | "offers", payload: unknown[]): Promise<Response | null> {
    const query = supabase.from("shukatsu_store");
    const { error } = await query.upsert({ user_id: targetUserId, store_key: store, payload, updated_at: new Date().toISOString() }, { onConflict: "user_id,store_key" });
    return error ? json({ error: "データベースの更新に失敗しました" }, 500) : null;
  }
  function requiredId(): string | Response { return typeof body.id === "string" && body.id.trim() ? body.id : json({ error: "id は必須です" }, 400); }
  try {
    switch (body.action) {
      case "list_companies": {
        const rows = await read("companies"); if (rows instanceof Response) return rows;
        if (ensureEventIds(rows)) { const err = await write("companies", rows); if (err) return err; }
        const selected = rows.filter((c) => isObject(c) && (body.onlyDeleted === true ? !!c.deletedAt : body.includeDeleted === true || !c.deletedAt)); return json({ companies: selected.map((company) => companyResponse(company as JsonObject)) });
      }
      case "add_company": {
        const rows = await read("companies"); if (rows instanceof Response) return rows;
        if (typeof body.name !== "string" || !body.name.trim()) return json({ error: "name は必須です" }, 400);
        if (!validUrlField(body, "mypage")) return json({ error: "mypage は https:// で始まる URL で指定してください" }, 400);
        if (!validUrlField(body, "recruitUrl")) return json({ error: "recruitUrl は https:// で始まる URL で指定してください" }, 400);
        for (const field of Object.keys(companyFieldMap) as (keyof typeof companyFieldMap)[]) if (body[field] !== undefined && typeof body[field] !== "string") return json({ error: `${field} は文字列で指定してください` }, 400);
        const name = body.name.trim(), key = name.toLocaleLowerCase();
        const duplicate = rows.find((x) => isObject(x) && !x.deletedAt && typeof x.name === "string" && x.name.trim().toLocaleLowerCase() === key);
        if (duplicate) return json({ company: duplicate, duplicate: true });
        const extra: JsonObject = {};
        for (const field of ["status", "preEventMemo", "rank", "mypage"]) if (body[field] !== undefined) extra[field] = body[field];
        const company: JsonObject = { id: id(), values: companyValues(name, { ...body, size: body.scale, business: body.coreBusiness, tohoku: body.tohokuBase, url: body.recruitUrl }), headers: companyHeaders, category: typeof body.category === "string" ? body.category : "", name, size: typeof body.scale === "string" ? body.scale : "", tohoku: typeof body.tohokuBase === "string" ? body.tohokuBase : "", capital: "", business: typeof body.coreBusiness === "string" ? body.coreBusiness : "", area: "", jobs: "", location: "", schedule: typeof body.schedule === "string" ? body.schedule : "", url: typeof body.recruitUrl === "string" ? body.recruitUrl : "", boardExtra: extra, deletedAt: null };
        rows.push(company); const err = await write("companies", rows); if (err) return err;
        return json({ company, duplicate: false }, 201);
      }
      case "update_company": {
        const rows = await read("companies"); if (rows instanceof Response) return rows;
        if (ensureEventIds(rows)) { const err = await write("companies", rows); if (err) return err; }
        const identifier = body.id ?? body.name;
        if (typeof identifier !== "string" || !identifier.trim()) return json({ error: "id または name を指定してください" }, 400);
        let i = rows.findIndex((x) => isObject(x) && !x.deletedAt && x.id === body.id && body.id !== undefined);
        if (i < 0 && typeof body.name === "string") i = rows.findIndex((x) => isObject(x) && !x.deletedAt && x.name === body.name);
        if (i < 0) return json({ error: "対象企業が見つかりません" }, 404);
        const company = { ...(rows[i] as JsonObject) }, e = isObject(company.boardExtra) ? { ...company.boardExtra } : {}; let changed = false;
        if (Object.hasOwn(body, "name")) { if (typeof body.name !== "string" || !body.name.trim()) return json({ error: "name は空でない文字列で指定してください" }, 400); company.name = body.name.trim(); const headers = Array.isArray(company.headers) ? company.headers : companyHeaders; const values = Array.isArray(company.values) ? [...company.values] : companyValues(String(company.name)); const nameIndex = headers.findIndex((h) => typeof h === "string" && h.includes("企業名")); if (nameIndex >= 0) values[nameIndex] = company.name; company.headers = headers; company.values = values; changed = true; }
        for (const field of ["status", "rank", "preEventMemo"]) if (Object.hasOwn(body, field)) { if (body[field] !== null && typeof body[field] !== "string") return json({ error: `${field} は文字列または null で指定してください` }, 400); e[field] = body[field] ?? ""; changed = true; }
        if (Object.hasOwn(body, "schedule")) { if (body.schedule !== null && typeof body.schedule !== "string") return json({ error: "schedule は文字列または null で指定してください" }, 400); company.schedule = body.schedule ?? ""; changed = true; }
        if (Object.hasOwn(body, "mypage")) { if (!validUrlField(body, "mypage")) return json({ error: "mypage は空文字または https:// で始まる URL で指定してください" }, 400); e.mypage = body.mypage ?? ""; changed = true; }
        for (const field of Object.keys(companyFieldMap) as (keyof typeof companyFieldMap)[]) if (Object.hasOwn(body, field)) {
          if (typeof body[field] !== "string") return json({ error: field === "recruitUrl" ? "recruitUrl は空文字または https:// で始まる URL で指定してください" : `${field} は文字列で指定してください` }, 400);
          if (field === "recruitUrl" && !validUrlField(body, field)) return json({ error: "recruitUrl は空文字または https:// で始まる URL で指定してください" }, 400);
          setCompanyField(company, field, body[field] as string); changed = true;
        }
        let savedEvent: JsonObject | undefined;
        if (Object.hasOwn(body, "add_event")) { const event = body.add_event; if (!isObject(event) || !isRealDate(event.date) || typeof event.name !== "string" || !event.name.trim() || typeof event.type !== "string") return json({ error: "add_event は有効な date、name、type が必要です" }, 400); const events = Array.isArray(e.events) ? [...e.events] : []; const at = events.findIndex((x) => isObject(x) && x.date === event.date && x.name === event.name); const existingId = at < 0 ? undefined : (events[at] as JsonObject).id; savedEvent = at < 0 ? { ...event, id: typeof event.id === "string" && event.id.trim() ? event.id : id(), deletedAt: null } : { ...(events[at] as JsonObject), ...event, id: typeof existingId === "string" && existingId.trim() ? existingId : id() }; if (at < 0) events.push(savedEvent); else events[at] = savedEvent; e.events = events; changed = true; }
        for (const action of ["update_event", "delete_event", "restore_event"]) if (Object.hasOwn(body, action)) { const input = body[action]; if (!isObject(input) || typeof input.id !== "string") return json({ error: `${action} は id が必要です` }, 400); const events = Array.isArray(e.events) ? [...e.events] : []; const at = events.findIndex((x) => isObject(x) && x.id === input.id); if (at < 0) return json({ error: "対象イベントが見つかりません" }, 404); const old = events[at] as JsonObject; if (action === "delete_event") events[at] = { ...old, deletedAt: new Date().toISOString() }; else if (action === "restore_event") events[at] = { ...old, deletedAt: null }; else { if (Object.hasOwn(input, "date") && !validDateField(input, "date")) return json({ error: "date は空文字または実在する YYYY-MM-DD で指定してください" }, 400); events[at] = { ...old, ...input, id: old.id }; } e.events = events; changed = true; }
        if (!changed) return json({ error: "更新可能な項目を1つ以上指定してください" }, 400);
        company.boardExtra = e; rows[i] = company; const err = await write("companies", rows); if (err) return err;
        return json({ company: companyResponse(company), ...(savedEvent ? { event: savedEvent, id: savedEvent.id } : {}) });
      }
      case "delete_company": case "restore_company": case "delete_todo": case "restore_todo": case "delete_offer": case "restore_offer": {
        const action = String(body.action), store = action.includes("company") ? "companies" : action.includes("todo") ? "todos" : "offers";
        const rows = await read(store); if (rows instanceof Response) return rows;
        if (action === "delete_offer" && !(typeof body.id === "string" && body.id.trim()) && !(typeof body.companyName === "string" && body.companyName.trim())) return json({ error: "id または companyName を指定してください" }, 400);
        if (action !== "delete_offer") { const rid = requiredId(); if (rid instanceof Response) return rid; }
        const normalize = (s: string) => s.normalize("NFKC").trim().replace(/\s+/g, "").toLocaleLowerCase();
        let i = typeof body.id === "string" ? rows.findIndex((x) => isObject(x) && x.id === body.id) : -1;
        if (i < 0 && action === "delete_offer" && typeof body.companyName === "string") i = rows.findIndex((x) => isObject(x) && typeof x.companyName === "string" && normalize(x.companyName) === normalize(body.companyName as string));
        if (i < 0 || !isObject(rows[i])) return json({ [action.startsWith("delete") ? "deleted" : "restored"]: false });
        const record = rows[i] as JsonObject, deleting = action.startsWith("delete");
        if (deleting && record.deletedAt) return json({ deleted: false });
        if (!deleting && !record.deletedAt) return json({ restored: false });
        if (deleting) { const previous = { ...record }; rows[i] = { ...record, deletedAt: new Date().toISOString() }; const err = await write(store, rows); if (err) return err; return json({ deleted: true, [store === "companies" ? "company" : store === "todos" ? "todo" : "offer"]: previous }); }
        rows[i] = { ...record, deletedAt: null }; const err = await write(store, rows); if (err) return err;
        return json({ [store === "companies" ? "company" : store === "todos" ? "todo" : "offer"]: rows[i] });
      }
      case "list_todos": { const rows = await read("todos"); if (rows instanceof Response) return rows; const selected = rows.filter((x) => isObject(x) && (body.onlyDeleted === true ? !!x.deletedAt : body.includeDeleted === true || !x.deletedAt)); return json({ todos: body.include_done === true || body.includeDeleted === true || body.onlyDeleted === true ? selected : selected.filter((x) => x.done === false) }); }
      case "complete_todo": case "uncomplete_todo": case "update_todo": {
        const rows = await read("todos"); if (rows instanceof Response) return rows; const rid = requiredId(); if (rid instanceof Response) return rid;
        const i = rows.findIndex((x) => isObject(x) && !x.deletedAt && x.id === body.id); if (i < 0) return json({ error: "対象のToDoが見つかりません" }, 404);
        if (body.action === "complete_todo" || body.action === "uncomplete_todo") rows[i] = { ...(rows[i] as JsonObject), done: body.action === "complete_todo" };
        else { if (!validDateField(body, "dueDate")) return json({ error: "dueDate は空文字または実在する YYYY-MM-DD で指定してください" }, 400); const todo = { ...(rows[i] as JsonObject) }; let changed = false; for (const k of ["title", "dueDate", "priority", "memo", "company", "done"]) if (Object.hasOwn(body, k)) { if (k === "done" && typeof body[k] !== "boolean") return json({ error: "done は boolean で指定してください" }, 400); todo[k] = body[k] ?? ""; changed = true; } if (!changed) return json({ error: "更新可能な項目を1つ以上指定してください" }, 400); rows[i] = todo; }
        const err = await write("todos", rows); if (err) return err; return json({ todo: rows[i] });
      }
      case "list_offers": { const rows = await read("offers"); if (rows instanceof Response) return rows; const selected = rows.filter((x) => isObject(x) && (body.onlyDeleted === true ? !!x.deletedAt : body.includeDeleted === true || !x.deletedAt)); return json({ offers: typeof body.status === "string" ? selected.filter((x) => x.status === body.status) : selected }); }
      case "update_offer": {
        const rows = await read("offers"); if (rows instanceof Response) return rows; const identifier = body.id ?? body.companyName; if (typeof identifier !== "string" || !identifier.trim()) return json({ error: "id または companyName を指定してください" }, 400);
        const normalize = (s: string) => s.normalize("NFKC").replace(/\s+/g, "").toLocaleLowerCase(); let i = typeof body.id === "string" ? rows.findIndex((x) => isObject(x) && !x.deletedAt && x.id === body.id) : -1;
        if (i < 0 && typeof body.companyName === "string") { const want = normalize(body.companyName); i = rows.findIndex((x) => isObject(x) && !x.deletedAt && typeof x.companyName === "string" && (normalize(x.companyName) === want || normalize(x.companyName).includes(want) || want.includes(normalize(x.companyName)))); }
        if (i < 0) return json({ error: "対象のオファーが見つかりません" }, 404); if (!validDateField(body, "deadline") || !validDateField(body, "receivedAt")) return json({ error: "deadline / receivedAt は空文字または実在する YYYY-MM-DD で指定してください" }, 400); if (!validUrlField(body, "url")) return json({ error: "url は空文字または https:// で始まる URL で指定してください" }, 400);
        const offer = { ...(rows[i] as JsonObject) }; let changed = false; for (const k of ["companyScale", "coreBusiness", "devDomain", "gradRoles28", "recruitmentCourse", "workLocation", "researchNote", "status", "deadline", "summary", "url", "source", "position", "offerType", "receivedAt"]) if (Object.hasOwn(body, k)) { offer[k === "recruitmentCourse" ? "gradRoles28" : k] = body[k] ?? ""; changed = true; }
        if (!changed) return json({ error: "更新可能な項目を1つ以上指定してください" }, 400); rows[i] = offer; const err = await write("offers", rows); if (err) return err; return json({ offer });
      }
      case "add_offer": {
        const rows = await read("offers"); if (rows instanceof Response) return rows; if (typeof body.companyName !== "string" || !body.companyName.trim()) return json({ error: "companyName は必須です" }, 400);
        if (!validDateField(body, "deadline")) return json({ error: "deadline は空文字または実在する YYYY-MM-DD で指定してください" }, 400); if (!validUrlField(body, "url")) return json({ error: "url は https:// で始まる URL で指定してください" }, 400);
        const companyName = body.companyName.trim(), source = typeof body.source === "string" ? body.source : "", norm = (s: string) => s.trim().replace(/\s+/g, "").toLocaleLowerCase();
        const duplicate = rows.find((x) => isObject(x) && !x.deletedAt && norm(String(x.companyName || "")) === norm(companyName) && x.source === source && ["未対応", "検討中"].includes(String(x.status))); if (duplicate) return json({ offer: duplicate, duplicate: true });
        const offer: JsonObject = { id: id(), companyName, source, offerType: body.offerType ?? "", position: body.position ?? "", deadline: body.deadline ?? "", summary: body.summary ?? "", url: body.url ?? "", status: "未対応", receivedAt: body.receivedAt ?? new Date().toISOString(), companyScale: body.companyScale ?? "", coreBusiness: body.coreBusiness ?? "", devDomain: body.devDomain ?? "", gradRoles28: body.gradRoles28 ?? body.recruitmentCourse ?? "", workLocation: body.workLocation ?? "", researchNote: body.researchNote ?? "", deletedAt: null };
        const err = await write("offers", [offer, ...rows]); if (err) return err; return json({ offer, duplicate: false }, 201);
      }
      case "add_todo": {
        const rows = await read("todos"); if (rows instanceof Response) return rows; if (typeof body.company !== "string" || !body.company.trim() || typeof body.title !== "string" || !body.title.trim()) return json({ error: "company と title は空でない文字列で指定してください" }, 400);
        if (!validDateField(body, "dueDate")) return json({ error: "dueDate は空文字または実在する YYYY-MM-DD で指定してください" }, 400); const dueDate = body.dueDate ?? "", priority = body.priority ?? "いつでも可"; if (typeof priority !== "string") return json({ error: "priority は文字列で指定してください" }, 400);
        const existing = rows.find((x) => isObject(x) && !x.deletedAt && x.done === false && x.company === body.company && x.title === body.title); if (existing) return json({ todo: existing, duplicate: true });
        const todo: JsonObject = { id: id(), done: false, memo: body.memo ?? "", title: body.title, company: body.company, dueDate, priority, deletedAt: null }; rows.push(todo); const err = await write("todos", rows); if (err) return err; return json({ todo, duplicate: false }, 201);
      }
      default: return json({ error: "指定された action はサポートされていません" }, 400);
    }
  } catch (error) { return json({ error: `リクエストの処理に失敗しました: ${errorMessage(error)}` }, 500); }
});
