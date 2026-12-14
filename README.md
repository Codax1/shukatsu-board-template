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

---

## 自分専用環境のセットアップ手順（約5分）

### Step 1. このテンプレートを自分の GitHub にコピー

1. このリポジトリ右上の緑色のボタン **「Use this template」→「Create a new repository」** をクリックします（Repository name は `shukatsu-board` など任意、公開設定は **Private（非公開）** を推奨）。
2. コピーしたリポジトリを自分の PC にクローンするか、そのまま Step 3 の Vercel デプロイへ進みます。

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
4. **APIキーの取得**
   - 左メニューの **Project Settings → API**（または Data API / API Keys）から以下の2つを控えます。
     - `Project URL`（`https://xxxx.supabase.co`）
     - `anon` `public` キー（`eyJ...` または `sb_publishable_...`）
   - ※ `service_role` キーは絶対にフロントエンドへ設定しないでください。

---

### Step 3. Vercel にデプロイしてスマホ・PCから使う

1. [Vercel](https://vercel.com/) にログインし、**「Add New...」→「Project」** から Step 1 で作成した自分のリポジトリを Import します。
2. **Environment Variables** を開き、Step 2 で控えた2つの環境変数を登録します。
   - `VITE_SUPABASE_URL` = あなたの Project URL
   - `VITE_SUPABASE_ANON_KEY` = あなたの anon public キー
3. ビルド設定（Framework Preset: `Vite` / Build Command: `npm run build` / Output Directory: `dist`）のまま **Deploy** をクリックします。
4. デプロイ完了後、発行された本番 URL（`https://xxxx.vercel.app`）をコピーし、Supabase の **Authentication → URL Configuration** の **Site URL** と **Redirect URLs** に貼り付けて保存します。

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
