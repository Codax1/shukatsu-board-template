# 就活ボード

企業情報、選考状況、予定、タスク、エントリーシートを管理するアプリです。初期状態は企業0社です。

## 1. ローカルで起動

Node.js 24 を用意し、プロジェクトのルートで実行します。

```sh
npm install
cp .env.example .env.local
```

## 2. Supabase を設定

Supabase プロジェクトの SQL Editor で次の SQL を実行します。ユーザーごとにデータを分け、本人だけが読み書きできるポリシーを設定します。

```sql
create table if not exists public.shukatsu_store (
  user_id uuid not null references auth.users(id) on delete cascade,
  store_key text not null,
  payload jsonb not null default 'null'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, store_key)
);

alter table public.shukatsu_store enable row level security;

create policy "Users can read their own shukatsu data"
on public.shukatsu_store for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can insert their own shukatsu data"
on public.shukatsu_store for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own shukatsu data"
on public.shukatsu_store for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
```

Supabase の **Project Settings → API** から Project URL と anon/publishable key を取得し、`.env.local` に設定します。

```dotenv
VITE_SUPABASE_URL=https://あなたのプロジェクト.supabase.co
VITE_SUPABASE_ANON_KEY=あなたの公開用キー
```

公開用キーだけを設定してください。`service_role` キーはブラウザーに公開しないでください。Supabase の Authentication → Users で利用者アカウントを作成し、認証画面からログインします（アプリ内に新規登録画面はありません）。

## 3. 開発サーバー

```sh
npm run dev
```

## 4. Vercel にデプロイ

1. このフォルダを自分の GitHub リポジトリに push し、Vercel でそのリポジトリを Import します。
2. Vercel の Project Settings → Environment Variables に `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` を登録します。
3. Build Command は `npm run build`、Output Directory は `dist` にして Deploy します。
4. Supabase の Authentication → URL Configuration で、Vercel の URL を Site URL と Redirect URLs に追加します。

環境変数を変更した場合は再デプロイしてください。
