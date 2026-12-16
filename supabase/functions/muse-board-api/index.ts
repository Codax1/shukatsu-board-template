import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-api-key, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};

type JsonObject = Record<string, unknown>;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders });
}

function isObject(value: unknown): value is JsonObject {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isRealDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "予期しないエラーが発生しました";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "POST リクエストを使用してください" }, 405);

  const apiKey = Deno.env.get("MUSE_API_KEY");
  const suppliedKey = req.headers.get("x-api-key");
  if (!apiKey || !suppliedKey || suppliedKey !== apiKey) {
    return json({ error: "認証に失敗しました" }, 401);
  }

  const targetUserId = Deno.env.get("TARGET_USER_ID");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!targetUserId || !supabaseUrl || !serviceRoleKey) {
    return json({ error: "サーバー設定が不足しています" }, 500);
  }

  let body: JsonObject;
  try {
    const parsed: unknown = await req.json();
    if (!isObject(parsed)) return json({ error: "JSON オブジェクトが必要です" }, 400);
    body = parsed;
  } catch {
    return json({ error: "JSON リクエストを解析できません" }, 400);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  async function readPayload(storeKey: "companies" | "todos" | "offers"): Promise<unknown[] | Response> {
    const { data, error } = await supabase
      .from("shukatsu_store")
      .select("payload")
      .eq("user_id", targetUserId)
      .eq("store_key", storeKey)
      .maybeSingle();
    if (error) return json({ error: "データベースの読み取りに失敗しました", details: error.message }, 500);
    if (!data) return storeKey === "offers" ? [] : json({ error: `${storeKey} のデータが見つかりません` }, 404);
    if (!Array.isArray(data.payload)) return json({ error: `${storeKey} の payload が配列ではありません` }, 500);
    return data.payload;
  }

  async function writePayload(storeKey: "companies" | "todos" | "offers", payload: unknown[]): Promise<Response | null> {
    const query = supabase.from("shukatsu_store");
    const { error } = storeKey === "offers"
      ? await query.upsert({ user_id: targetUserId, store_key: storeKey, payload, updated_at: new Date().toISOString() }, { onConflict: "user_id,store_key" })
      : await query.update({ payload, updated_at: new Date().toISOString() }).eq("user_id", targetUserId).eq("store_key", storeKey);
    if (error) return json({ error: "データベースの更新に失敗しました", details: error.message }, 500);
    return null;
  }

  try {
    switch (body.action) {
      case "list_companies": {
        const rows = await readPayload("companies");
        if (rows instanceof Response) return rows;
        const companies = rows.filter(isObject).map((company) => {
          const extra = isObject(company.boardExtra) ? company.boardExtra : {};
          return {
            id: company.id,
            name: company.name,
            schedule: company.schedule,
            status: extra.status,
            rank: extra.rank,
            events: Array.isArray(extra.events) ? extra.events : [],
            preEventMemo: extra.preEventMemo,
          };
        });
        return json({ companies });
      }

      case "update_company": {
        const rows = await readPayload("companies");
        if (rows instanceof Response) return rows;
        const identifier = body.id ?? body.name;
        if (typeof identifier !== "string" || !identifier.trim()) {
          return json({ error: "id または name を指定してください" }, 400);
        }
        let index = rows.findIndex((row) => isObject(row) && row.id === body.id && body.id !== undefined);
        if (index < 0 && typeof body.name === "string") {
          index = rows.findIndex((row) => isObject(row) && row.name === body.name);
        }
        if (index < 0) {
          const wanted = identifier.trim().toLocaleLowerCase();
          index = rows.findIndex((row) => isObject(row) &&
            [row.id, row.name].some((value) => typeof value === "string" && value.trim().toLocaleLowerCase() === wanted));
        }
        if (index < 0 || !isObject(rows[index])) return json({ error: "対象企業が見つかりません" }, 404);

        const company = { ...rows[index] };
        const extra = isObject(company.boardExtra) ? { ...company.boardExtra } : {};
        let changed = false;
        if (Object.hasOwn(body, "status")) {
          if (typeof body.status !== "string") return json({ error: "status は文字列で指定してください" }, 400);
          extra.status = body.status;
          changed = true;
        }
        if (Object.hasOwn(body, "schedule")) {
          if (typeof body.schedule !== "string") return json({ error: "schedule は文字列で指定してください" }, 400);
          company.schedule = body.schedule;
          changed = true;
        }
        if (Object.hasOwn(body, "preEventMemo")) {
          if (typeof body.preEventMemo !== "string") return json({ error: "preEventMemo は文字列で指定してください" }, 400);
          const previous = typeof extra.preEventMemo === "string" ? extra.preEventMemo : "";
          extra.preEventMemo = body.append_memo === true && previous
            ? `${previous}\n${body.preEventMemo}`
            : body.append_memo === true ? body.preEventMemo : body.preEventMemo;
          changed = true;
        }
        if (Object.hasOwn(body, "mypage")) {
          if (typeof body.mypage !== "string" || !/^https?:\/\//i.test(body.mypage)) {
            return json({ error: "mypage は http:// または https:// URL で指定してください" }, 400);
          }
          extra.mypage = body.mypage;
          changed = true;
        }
        if (Object.hasOwn(body, "add_event")) {
          const event = body.add_event;
          if (!isObject(event) || !isRealDate(event.date) || typeof event.name !== "string" || !event.name.trim() || typeof event.type !== "string") {
            return json({ error: "add_event は有効な date、name、type が必要です" }, 400);
          }
          if (event.result !== undefined && typeof event.result !== "string") return json({ error: "event.result は文字列で指定してください" }, 400);
          if (event.done !== undefined && typeof event.done !== "boolean") return json({ error: "event.done は boolean で指定してください" }, 400);
          if (event.matches !== undefined && (!Array.isArray(event.matches) || !event.matches.every((v) => typeof v === "string"))) {
            return json({ error: "event.matches は文字列配列で指定してください" }, 400);
          }
          if (event.excluded !== undefined && typeof event.excluded !== "boolean") return json({ error: "event.excluded は boolean で指定してください" }, 400);
          const events = Array.isArray(extra.events) ? [...extra.events] : [];
          const eventIndex = events.findIndex((existing) => isObject(existing) && existing.date === event.date && existing.name === event.name);
          const normalizedEvent = {
            date: event.date,
            name: event.name,
            type: event.type,
            ...(event.result !== undefined ? { result: event.result } : {}),
            done: event.done ?? false,
            ...(event.matches !== undefined ? { matches: event.matches } : {}),
            excluded: event.excluded ?? false,
          };
          if (eventIndex >= 0) events[eventIndex] = { ...(isObject(events[eventIndex]) ? events[eventIndex] : {}), ...normalizedEvent };
          else events.push(normalizedEvent);
          extra.events = events;
          changed = true;
        }
        if (!changed) return json({ error: "更新可能な項目を1つ以上指定してください" }, 400);
        company.boardExtra = extra;
        rows[index] = company;
        const writeError = await writePayload("companies", rows);
        if (writeError) return writeError;
        return json({ company: { id: company.id, name: company.name, schedule: company.schedule, status: extra.status, rank: extra.rank, events: extra.events, preEventMemo: extra.preEventMemo } });
      }

      case "list_todos": {
        const rows = await readPayload("todos");
        if (rows instanceof Response) return rows;
        const todos = body.include_done === true ? rows : rows.filter((todo) => isObject(todo) && todo.done === false);
        return json({ todos });
      }

      case "list_offers": {
        const rows = await readPayload("offers");
        if (rows instanceof Response) return rows;
        const offers = typeof body.status === "string" ? rows.filter((offer) => isObject(offer) && offer.status === body.status) : rows;
        return json({ offers });
      }

      case "update_offer": {
        const rows = await readPayload("offers");
        if (rows instanceof Response) return rows;
        const identifier = body.id ?? body.companyName;
        if (typeof identifier !== "string" || !identifier.trim()) return json({ error: "id または companyName を指定してください" }, 400);
        const normalize = (value: string) => value.normalize("NFKC").replace(/\s+/g, "").toLocaleLowerCase();
        let index = typeof body.id === "string" ? rows.findIndex((offer) => isObject(offer) && offer.id === body.id) : -1;
        if (index < 0 && typeof body.companyName === "string") {
          const wanted = normalize(body.companyName);
          index = rows.findIndex((offer) => isObject(offer) && typeof offer.companyName === "string" && (normalize(offer.companyName) === wanted || normalize(offer.companyName).includes(wanted) || wanted.includes(normalize(offer.companyName))));
        }
        if (index < 0) return json({ error: "対象のオファーが見つかりません" }, 404);
        const allowed = ["companyScale", "coreBusiness", "devDomain", "recruitmentCourse", "workLocation", "researchNote", "status", "deadline", "summary"];
        const offer = { ...(rows[index] as JsonObject) };
        let changed = false;
        for (const key of allowed) if (Object.prototype.hasOwnProperty.call(body, key)) { offer[key] = body[key]; changed = true; }
        if (!changed) return json({ error: "更新可能な項目を1つ以上指定してください" }, 400);
        rows[index] = offer;
        const writeError = await writePayload("offers", rows);
        if (writeError) return writeError;
        return json({ offer });
      }

      case "add_offer": {
        const rows = await readPayload("offers");
        if (rows instanceof Response) return rows;
        if (typeof body.companyName !== "string" || !body.companyName.trim()) return json({ error: "companyName は必須です" }, 400);
        const companyName = body.companyName.trim();
        const source = typeof body.source === "string" ? body.source : "";
        const normalize = (value: string) => value.trim().replace(/\s+/g, "").toLocaleLowerCase();
        const duplicate = rows.find((offer) => isObject(offer) && normalize(String(offer.companyName || "")) === normalize(companyName) && offer.source === source && ["未対応", "検討中"].includes(String(offer.status)));
        if (duplicate) return json({ offer: duplicate, duplicate: true });
        const url = typeof body.url === "string" && /^https:\/\//i.test(body.url) ? body.url : "";
        const offer = {
          id: `muse-${Date.now()}-${crypto.randomUUID().replaceAll("-", "").slice(0, 10)}`,
          companyName, source,
          offerType: typeof body.offerType === "string" ? body.offerType : "",
          position: typeof body.position === "string" ? body.position : "",
          deadline: typeof body.deadline === "string" ? body.deadline : "",
          summary: typeof body.summary === "string" ? body.summary : "",
          url,
          status: "未対応",
          receivedAt: typeof body.receivedAt === "string" ? body.receivedAt : new Date().toISOString(),
          companyScale: typeof body.companyScale === "string" ? body.companyScale : "",
          coreBusiness: typeof body.coreBusiness === "string" ? body.coreBusiness : "",
          devDomain: typeof body.devDomain === "string" ? body.devDomain : "",
          recruitmentCourse: typeof body.recruitmentCourse === "string" ? body.recruitmentCourse : "",
          workLocation: typeof body.workLocation === "string" ? body.workLocation : "",
          researchNote: typeof body.researchNote === "string" ? body.researchNote : "",
        };
        const writeError = await writePayload("offers", [offer, ...rows]);
        if (writeError) return writeError;
        return json({ offer, duplicate: false }, 201);
      }

      case "add_todo": {
        const rows = await readPayload("todos");
        if (rows instanceof Response) return rows;
        if (typeof body.company !== "string" || !body.company.trim() || typeof body.title !== "string" || !body.title.trim()) {
          return json({ error: "company と title は空でない文字列で指定してください" }, 400);
        }
        const dueDate = body.dueDate === undefined ? "" : body.dueDate;
        if (dueDate !== "" && !isRealDate(dueDate)) return json({ error: "dueDate は空文字または実在する YYYY-MM-DD で指定してください" }, 400);
        const priority = body.priority === undefined ? "いつでも可" : body.priority;
        if (typeof priority !== "string") return json({ error: "priority は文字列で指定してください" }, 400);
        const existing = rows.find((todo) => isObject(todo) && todo.done === false && todo.company === body.company && todo.title === body.title);
        if (existing) return json({ todo: existing, duplicate: true });
        const todo = {
          id: `muse-${Date.now()}-${crypto.randomUUID().replaceAll("-", "").slice(0, 10)}`,
          done: false,
          memo: typeof body.memo === "string" ? body.memo : "",
          title: body.title,
          company: body.company,
          dueDate,
          priority,
        };
        rows.push(todo);
        const writeError = await writePayload("todos", rows);
        if (writeError) return writeError;
        return json({ todo, duplicate: false }, 201);
      }

      default:
        return json({ error: "action は list_companies、update_company、list_todos、add_todo、list_offers、add_offer、update_offer のいずれかを指定してください" }, 400);
    }
  } catch (error) {
    return json({ error: "リクエストの処理に失敗しました", details: errorMessage(error) }, 500);
  }
});
