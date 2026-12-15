# 就活ボード（Shukatsu Board）

企業研究・選考状況・スケジュール・ToDo・エントリーシートの添削履歴を1つに集約し、**PCとスマホでリアルタイム同期できる就活管理ダッシュボード**です。

> **初期状態について**：本テンプレートの初期データは「企業0社」のクリーンな状態です。自分の志望企業を自由に追加して使えます。

---

## 主な機能

- **IT業界8カテゴリ分類＆ワンタップ絞り込み**
  - `独立系SIer` / `ユーザー系SIer` / `メーカー系SIer` / `ITコンサル・シンクタンク（日系）` / `外資系IT・コンサル` / `自社開発・Web/SaaS` / `データ分析・AI専門` / `SES・技術派遣`（＋自由入力）で企業を整理し、タグで即座に比較・絞り込みができます。
- **選考管理・企業調査データの一元化**
  - 志望度ランク・選考ステータス・マイページURL・ID/PWメモ・参加前後のログを企業ごとに集約。マイページURLを入力するとステータスも自動で更新されます。
- **スケジュール＆ToDoの自動連動**
  - 説明会・面接・ES締切を登録するとカレンダーとToDoリストに自動反映され、直近のタスク漏れを防ぎます。
- **エントリーシート（ES）管理・添削タイムライン**
  - 企業ごと・共通（ガクチカ／自己PR）ごとに、**初稿 → キャリアセンター添削 → 最終提出版**の変遷をリアルタイム文字数カウント付きで記録。「この版をベースに次を作成」や「初稿と最新を比較」にも対応しています。
- **AI壁打ち用ワンタップコピー**
  - 企業の基本スペック・事業内容・参加ログ・最新ESをMarkdown形式で一括コピー可能。ChatGPT や Gemini にそのまま貼り付けて、ES添削や想定質問の壁打ちができます。
- **PC・スマホ完全対応（リアルタイム同期）**
  - 外出先ではスマホからサッとメモやマイページ確認を行い、自宅ではPCの広い画面で企業比較やES作成を進められます。

---

## 技術スタック

- **Frontend**: React / TypeScript / Vite / Tailwind CSS / Lucide Icons
- **Backend / Auth / DB**: Supabase（PostgreSQL + Row Level Security）
- **Hosting**: Vercel
- **Automation**: GitHub Actions（Supabase スリープ防止用定期実行）

---

## 自分専用環境のセットアップ手順（約5〜10分）

### Step 1. このテンプレートを自分の GitHub にコピー

1. このリポジトリ右上の緑色のボタン **「Use this template」→「Create a new repository」** をクリックします。
   - Repository name：`shukatsu-board` など任意
   - 公開設定：**Private（非公開）** を推奨
2. 作成したリポジトリをそのまま使って Step 3 の Vercel デプロイへ進めます。

---

### Step 2. Supabase の準備（無料枠でOK）

1. [Supabase](https://supabase.com/) にログインし、新しいプロジェクトを作成します（Region は `Northeast Asia (Tokyo)` 推奨）。
2. 左メニューの **SQL Editor** を開き、以下の SQL を貼り付けて **Run** を実行します（ユーザーごとにデータを隔離するテーブルとセキュリティポリシーを作成します）。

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

3. **ログイン用アカウントの作成**
   - 左メニューの **Authentication → Users** を開き、**「Add user」→「Create new user」** をクリックします。
   - 自分のメールアドレスとパスワードを入力し、**「Auto Confirm User」にチェックを入れた状態**で作成します（本アプリには不正登録防止のため新規サインアップ画面を設けていません）。
4. **URL と API キーの取得**
   - 左メニューの **Project Settings → Data API**（または API）から **`Project URL`**（`https://xxxx.supabase.co`）を控えます。
   - 同じく **Project Settings → API Keys**（または API）から **`Publishable key`**（`sb_publishable_...` または `anon` `public` キー `eyJ...`）を控えます。
   - ※ `secret` / `service_role` キーは絶対にフロントエンドへ設定しないでください。

---

### Step 3. Vercel にデプロイしてスマホ・PCから使う

1. [Vercel](https://vercel.com/) にログインし、**「Add New...」→「Project」** から Step 1 で作成した自分のリポジトリを Import します。
2. **Environment Variables** を開き、Step 2 で控えた2つの環境変数を登録します。
   - `VITE_SUPABASE_URL` = あなたの Project URL（`https://xxxx.supabase.co`）
   - `VITE_SUPABASE_ANON_KEY` = あなたの Publishable / anon public キー
3. ビルド設定（Framework Preset: `Vite` / Build Command: `npm run build` / Output Directory: `dist`）のまま **Deploy** をクリックします。
4. デプロイ完了後、発行された本番 URL（`https://xxxx.vercel.app`）をコピーし、Supabase の **Authentication → URL Configuration** を開いて以下を設定し **Save** します。
   - **Site URL**：`https://xxxx.vercel.app`
   - **Redirect URLs**：`https://xxxx.vercel.app/**`

---

### Step 4. 【推奨】Supabase の自動スリープ防止設定（GitHub Actions）

Supabase の無料プランは **7日間アクセスがないとプロジェクトが一時停止（Pause）** になります。同梱の `.github/workflows/keep-alive.yml` を使うと、3日おきに自動で軽量アクセスを送り、就活のオフ期間中もデータベースを稼働状態に保てます。

1. Step 1 で作成した自分の GitHub リポジトリで、**Settings → Secrets and variables → Actions** を開きます。
2. **New repository secret** から以下の2つを登録します（**Repository secrets** に登録してください）。
   - `SUPABASE_URL`：`https://xxxx.supabase.co`（※末尾の `/` や `/rest/v1/` は付けない）
   - `SUPABASE_ANON_KEY`：Step 2 で控えた Publishable / anon public キー
3. リポジトリ上部の **Actions** タブを開きます（テンプレートから複製した直後はワークフローが無効になっている場合があるため、有効化ボタンが表示されていたらクリックします）。
4. 左メニューの **Keep Supabase Alive** を選び、**Run workflow** から手動テストを実行して緑色のチェックマーク（✓）がつけば設定完了です。

---

## 運用メモ

- **研究室や友人グループで1つの環境を共有したい場合**
  - Supabase の **Authentication → Users** からメンバー分のアカウントを作成すれば、1つのアプリ URL を複数人で共有できます。データベース側の Row Level Security（RLS）により、ログインしたユーザー同士で互いのデータが閲覧されることはありません。
  - ※ただし、Supabase プロジェクトの管理者（作成者）だけはダッシュボードから全データを閲覧できる仕様のため、完全に個人で閉じたい場合は各自でこのテンプレートから環境を構築してください。

---

## ローカル環境で起動・カスタマイズする場合

Node.js 20 以上がインストールされた環境で実行してください。

```sh
npm install
cp .env.example .env.local
```

`.env.local` を開き、Supabase の URL とキーを記入して起動します。

```sh
npm run dev
```

> **補足**：`.env.local` を設定せずに起動した場合は、Supabase 同期なしの「ブラウザローカル保存（localStorage）モード」として動作するため、UIの試用だけなら環境変数なしでもすぐ確認できます。

---

## AI連携（Muse / カスタムコネクター）セットアップ

Muse などの AI アシスタントから、自分の就活ボードの企業情報と ToDo を参照し、企業情報の一部更新と ToDo 追加を行えます。Edge Function は `shukatsu_store` の `companies` / `todos` データだけを対象にし、企業のログイン情報・パスワード・ES本文は返しません。

### 1. Supabase CLI でプロジェクトを準備

Step 2 で作成した Supabase プロジェクトにリンクした状態で、リポジトリのルートから実行します。Supabase CLI が未導入の場合は `npx supabase` を使えます。`TARGET_USER_ID` は Authentication → Users で確認できる、自分のログインユーザーの UUID です。API キーには十分に長いランダムな文字列を設定し、AI コネクターだけに登録してください。

```sh
npx supabase login
npx supabase link --project-ref <自分のプロジェクトID>
npx supabase secrets set TARGET_USER_ID="<自分のUUID>" MUSE_API_KEY="<任意のランダム文字列>"
npx supabase functions deploy muse-board-api --no-verify-jwt
```

`SUPABASE_URL` と `SUPABASE_SERVICE_ROLE_KEY` は Edge Function 実行環境で利用されます。Service Role キーはブラウザ、公開ソース、AI コネクターに設定しないでください。`TARGET_USER_ID` と `MUSE_API_KEY` は各自のプロジェクトで設定し、リポジトリに書き込まないでください。

### 2. カスタムコネクターを設定

コネクターの接続先は次のとおりです。

- **Method:** `POST`
- **Endpoint:** `https://<自分のプロジェクトID>.supabase.co/functions/v1/muse-board-api`
- **Headers:** `Content-Type: application/json` と `x-api-key: <自分が設定した MUSE_API_KEY>`
- **Body:** `{"action":"..."}` を含む JSON

コネクターに次の4アクションを登録します。

| action | 送信する JSON の例 | 動作 |
| --- | --- | --- |
| `list_companies` | `{"action":"list_companies"}` | `id`, `name`, `schedule`, `status`, `rank`, `events`, `preEventMemo` のみを返します。 |
| `list_todos` | `{"action":"list_todos"}` | 未完了 ToDo を返します。完了済みも含める場合は `{"action":"list_todos","include_done":true}` を送ります。 |
| `update_company` | `{"action":"update_company","id":"企業ID","status":"面接中","schedule":"次回面接 6/10"}` | `id` または `name` で既存企業を指定し、`status`, `schedule`, `preEventMemo`, `mypage`, `add_event` を更新できます。指定した項目だけを変更します。`preEventMemo` は `append_memo:true` とともに送ると既存メモへ追記します。`mypage` は `https://` URL のみ受け付けます。`add_event` は `{"date":"2026-06-10","name":"一次面接","type":"面接","result":""}` の形式で、同一内容のイベントを重複登録しません。 |
| `add_todo` | `{"action":"add_todo","company":"企業名","title":"面接の質問を準備","dueDate":"2026-06-08","priority":"通常"}` | ToDo を1件追加します。同じ企業・タイトルの未完了 ToDo があれば追加をスキップします。`dueDate` は未設定なら空文字列にします。 |

### 承認制の運用ルール

AI アシスタントには、**参照は依頼に沿って実行し、書き込み（企業情報の更新・イベント追加・ToDo 追加）は内容を提示してユーザーの承認を得てから実行する**よう指示してください。更新後は変更した内容を報告させてください。対応アクションは上記4つだけです。企業の新規作成・削除、ToDo 削除、ES データの参照・更新はできません。
