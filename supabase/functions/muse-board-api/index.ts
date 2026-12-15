const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-api-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type Company = Record<string, unknown> & {
  id: string;
  name: string;
  headers?: string[];
  values?: string[];
  boardExtra?: Record<string, unknown>;
};
type Todo = { id: string; title: string; company: string; priority: string; dueDate: string; memo: string; done: boolean; [key: string]: unknown };

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
});

const requiredEnv = (name: string) => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};

const supabaseRequest = async (path: string, init: RequestInit = {}) => {
  const url = requiredEnv("SUPABASE_URL");
  const serviceKey = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  if (!response.ok) throw new Error(`Supabase request failed (${response.status}): ${await response.text()}`);
  return response.status === 204 ? null : response.json();
};

const loadStore = async (storeKey: string) => {
  const userId = requiredEnv("TARGET_USER_ID");
  const rows = await supabaseRequest(`shukatsu_store?select=payload&user_id=eq.${encodeURIComponent(userId)}&store_key=eq.${encodeURIComponent(storeKey)}`) as Array<{ payload: unknown }>;
  return rows[0]?.payload ?? null;
};

const saveStore = async (storeKey: string, payload: unknown) => {
  const userId = requiredEnv("TARGET_USER_ID");
  await supabaseRequest("shukatsu_store?on_conflict=user_id,store_key", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ user_id: userId, store_key: storeKey, payload, updated_at: new Date().toISOString() }),
  });
};

const safeCompany = (company: Company) => ({
  id: company.id,
  name: company.name,
  schedule: company.schedule ?? "",
  status: company.boardExtra?.status ?? "未着手",
  rank: company.boardExtra?.rank ?? "検討中",
  events: Array.isArray(company.boardExtra?.events) ? company.boardExtra.events : [],
  preEventMemo: company.boardExtra?.preEventMemo ?? "",
});

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const apiKey = requiredEnv("MUSE_API_KEY");
    if (request.headers.get("x-api-key") !== apiKey) return json({ error: "Unauthorized" }, 401);

    const body = await request.json();
    const action = body?.action;
    if (action === "list_companies") {
      const companies = await loadStore("companies");
      return json({ companies: Array.isArray(companies) ? (companies as Company[]).map(safeCompany) : [] });
    }
    if (action === "list_todos") {
      const [storedTodos, storedCompanies] = await Promise.all([loadStore("todos"), loadStore("companies")]);
      const todos = Array.isArray(storedTodos) ? storedTodos as Todo[] : [];
      const companies = Array.isArray(storedCompanies) ? storedCompanies as Company[] : [];
      const eventTodos = companies.flatMap((company) => {
        const events = Array.isArray(company.boardExtra?.events) ? company.boardExtra.events as Array<Record<string, unknown>> : [];
        return events.flatMap((event, index) => event.excluded ? [] : [{
          id: typeof event.todoId === "string" ? event.todoId : `schedule-${company.id}-${index}`,
          title: String(event.name ?? ""),
          company: company.name,
          priority: "急ぎ（期限あり）",
          dueDate: String(event.date ?? ""),
          memo: String(event.result ?? ""),
          done: event.done === true,
          scheduleLinked: true,
        }]);
      });
      const standaloneTodos = todos.filter((todo) => !companies.some((company) => {
        if (company.name !== todo.company && !company.name.includes(todo.company) && !todo.company.includes(company.name)) return false;
        const events = Array.isArray(company.boardExtra?.events) ? company.boardExtra.events as Array<Record<string, unknown>> : [];
        return !!todo.dueDate && events.some((event) => event.date === todo.dueDate);
      }));
      const list = [...standaloneTodos, ...eventTodos];
      return json({ todos: body.include_done === true ? list : list.filter((todo) => !todo.done) });
    }
    if (action === "update_company") {
      const companies = await loadStore("companies");
      if (!Array.isArray(companies)) return json({ error: "Company not found" }, 404);
      const index = companies.findIndex((company: Company) =>
        (body.id && company.id === body.id) || (body.name && company.name === body.name)
      );
      if (index < 0) return json({ error: "Company not found" }, 404);
      const company = companies[index] as Company;
      const extra = { ...(company.boardExtra || {}) };
      const updated: Company = { ...company, boardExtra: extra };

      if (typeof body.status === "string") extra.status = body.status;
      if (typeof body.preEventMemo === "string") {
        extra.preEventMemo = body.append_memo === true && extra.preEventMemo
          ? `${extra.preEventMemo}\n${body.preEventMemo}`
          : body.preEventMemo;
      }
      if (typeof body.mypage === "string") {
        if (!body.mypage.startsWith("https://")) return json({ error: "mypage must use https://" }, 400);
        extra.mypage = body.mypage;
      }
      if (typeof body.schedule === "string") {
        updated.schedule = body.schedule;
        if (Array.isArray(updated.headers) && Array.isArray(updated.values)) {
          const scheduleIndex = updated.headers.findIndex((header) => /スケジュール|直近イベント/.test(header));
          if (scheduleIndex >= 0) {
            const values = [...updated.values];
            values[scheduleIndex] = body.schedule;
            updated.values = values;
          }
        }
      }
      if (body.add_event && typeof body.add_event === "object") {
        const event = body.add_event;
        if (![event.date, event.name, event.type, event.result].every((value) => typeof value === "string")) {
          return json({ error: "add_event requires date, name, type, and result strings" }, 400);
        }
        const events = Array.isArray(extra.events) ? [...extra.events as Array<Record<string, unknown>>] : [];
        const duplicate = events.some((existing) =>
          existing.date === event.date && existing.name === event.name && existing.type === event.type && existing.result === event.result
        );
        if (!duplicate) events.push({ date: event.date, name: event.name, type: event.type, result: event.result, done: false });
        extra.events = events;
      }
      companies[index] = updated;
      await saveStore("companies", companies);
      return json({ company: safeCompany(updated) });
    }
    if (action === "add_todo") {
      if (![body.company, body.title, body.dueDate, body.priority].every((value) => typeof value === "string") || !body.title.trim()) {
        return json({ error: "company, title, dueDate, and priority strings are required" }, 400);
      }
      const [stored, storedCompanies] = await Promise.all([loadStore("todos"), loadStore("companies")]);
      const todos: Todo[] = Array.isArray(stored) ? stored as Todo[] : [];
      const companies: Company[] = Array.isArray(storedCompanies) ? storedCompanies as Company[] : [];
      const duplicateTodo = todos.some((todo) => !todo.done && todo.company === body.company && todo.title.trim() === body.title.trim());
      const duplicateEvent = companies.some((company) => company.name === body.company && Array.isArray(company.boardExtra?.events) && (company.boardExtra!.events as Array<Record<string, unknown>>).some((event) => !event.excluded && !event.done && event.name === body.title.trim()));
      const duplicate = duplicateTodo || duplicateEvent;
      if (duplicate) return json({ added: false, reason: "duplicate", todos });
      const todo: Todo = {
        id: `todo-${Date.now()}-${crypto.randomUUID()}`,
        company: body.company,
        title: body.title.trim(),
        dueDate: body.dueDate,
        priority: body.priority,
        memo: "",
        done: false,
      };
      todos.unshift(todo);
      await saveStore("todos", todos);
      return json({ added: true, todo });
    }
    return json({ error: "Unsupported action" }, 400);
  } catch (error) {
    console.error("muse-board-api error", error);
    return json({ error: "Internal server error" }, 500);
  }
});
