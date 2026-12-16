# 就活ボード（Shukatsu Board）

就活中の**企業研究・選考状況・マイページ情報・スケジュール・ToDo**を1か所に集約できる就活管理ダッシュボードです。

環境変数なしで手軽にローカル試用できるほか、GitHub + Supabase + Vercel の無料枠を使えば、**PCとスマホでリアルタイム同期する自分専用の就活管理環境**を約30分で構築できます。

> **初期サンプルデータについて**  
> 起動直後から画面や絞り込み機能を試せるよう、架空のサンプルデータ（企業4社・オファー2件・ES1件・ToDo3件・スケジュール）が含まれています。不要なサンプルは画面上から自由に編集・削除できます。

---

## このアプリのコンセプト

就活を進めていると、自分でエントリーした企業も逆求人経由の企業も増えていき、マイページURL・ID/PWメモの分散や、説明会・面接・ES締切のスケジュール把握、企業研究メモの分断が起きがちです。

本アプリは**「散らかりやすい就活情報を1つのプラットフォームにまとめる」**ことを目的に設計しています。検索・絞り込みエリアも**「検索バー」＋「絞り込み（適用件数バッジ）／並び替え」の2段構成**に集約しており、スマホからでも開いた瞬間に企業一覧へアクセスできます。

---

## 主な機能

### メイン機能
- **選考管理・企業調査データの一元化**：企業詳細モーダルで「選考管理（志望度・選考ステータス・マイページURL・ID/PWメモ・参加前メモ／参加後ログ／志望動機の軸）」と「企業調査データ」をタブで切り替えながら管理できます。
- **スケジュール＆ToDoの自動連動**：各企業に説明会・Webテスト・面接・ES締切などの選考イベントを登録すると、スケジュール画面へ自動で集約され、タスク漏れを防ぎます。
- **企業一覧の多軸絞り込み＆企業比較**：「絞り込み」パネル内に、IT業界8カテゴリ・希望エリア拠点・企業規模・選考状況・志望度・開発領域（OR絞り込み）をまとめて格納。気になる企業を最大3社までチェックして横並び比較できます。

### サブ機能・便利機能
- **逆求人オファー管理＆ブックマークレットによるワンアクション取り込み**：逆求人オファーを本命リストと分けて整理でき、ブックマークレットから1クリックで自動取り込みが可能。選考に進む企業は「承諾して企業一覧へ追加」で調査データごと昇格できます。
- **外部AI連携（AI壁打ちコピー＆Muse等）**：企業情報・参加ログ・最新ESをMarkdown形式でワンタップコピー可能。Edge Function（`muse-board-api`）をデプロイすれば外部AIから安全に読み書きできます（完全任意）。
- **ES管理・添削タイムライン＆主要就活サイトリンク**：初稿〜最終提出版の履歴管理と、マイナビ・キャリタス・TECH OFFER・LabBase へのクイックアクセスを備えています。

---

## 使い方の選び方（3つのモード）

| モード | 特徴 | 必要な準備・目安時間 | データ保存先 |
| :--- | :--- | :--- | :--- |
| **1. ローカル試用モード** | 環境変数なしですぐ触れる（UI確認・PC単体利用向け） | `npm install` のみ（約1〜5分） | ブラウザの `localStorage` |
| **2. クラウド同期モード（おすすめ）** | **PC・スマホでリアルタイム同期**。基本運用はここまでで完結 | GitHub + Supabase + Vercel（約30分・無料枠） | Supabase (PostgreSQL) |
| **3. 外部AI・ブックマークレット連携（任意）** | クラウド同期に加え、**Muse等のAI連携**や**ブックマークレット取り込み**を利用可能 | モード2 ＋ Edge Functions 設定（＋約20〜30分） | Supabase (PostgreSQL) |

> **外部AI連携（Muse等）について**  
> モード3は**完全に任意**の拡張機能です。未設定でも本体とPC・スマホ同期はすべて利用できます。外部AIを連携する場合は、個人情報保護のため**各AIサービス側の学習データ利用設定（オプトアウト）を確認・有効化したうえで**ご利用ください。

---

## モード1：ローカルで試す（約1〜5分）

```sh
git clone https://github.com/Codax1/shukatsu-board-template.git
cd shukatsu-board-template
npm install
npm run dev
```

ブラウザで `http://localhost:5173` を開くとサンプルデータ入りで起動します（`.env.example` を `.env.local` にコピーすればローカルからも Supabase に接続できます）。

---

## モード2：クラウド同期環境のセットアップ手順（おすすめ・約30分）

**Step 1〜3（GitHub + Supabase + Vercel）までで、PC・スマホ同期の最低限の運用環境が完成します。** Step 4 は無料枠で安定運用するための推奨設定です。

### Step 1. テンプレートを自分の GitHub に複製
1. リポジトリ右上の **「Use this template」→「Create a new repository」** をクリックし、**Private（非公開）** で作成します。

### Step 2. Supabase の準備（データベース＆認証）
1. [Supabase](https://supabase.com/) でプロジェクトを作成し（Region: `Northeast Asia (Tokyo)` 推奨）、**SQL Editor** で以下を実行します。

```sql
create table if not exists public.shukatsu_store (
  user_id uuid not null references auth.users(id) on delete cascade,
  store_key text not null,
  payload jsonb not null default 'null'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, store_key)
);
alter table public.shukatsu_store enable row level security;
create policy "Users can read their own shukatsu data" on public.shukatsu_store for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can insert their own shukatsu data" on public.shukatsu_store for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can update their own shukatsu data" on public.shukatsu_store for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
```

2. **Authentication → Users** の **「Add user」→「Create new user」** から、自分のメールアドレスとパスワードを入力し **「Auto Confirm User」にチェックを入れて**ログイン用アカウントを作成します。
3. **Project Settings** から **Project URL** と **Publishable / anon public キー** を控えます（`service_role` キーはフロントエンドに設定しないでください）。

### Step 3. Vercel にデプロイ（ここまでで基本のクラウド同期が完了）
1. [Vercel](https://vercel.com/) で Step 1 のリポジトリを Import し、**Environment Variables** に `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` を登録して **Deploy** します。
2. 発行された本番 URL（`https://xxxx.vercel.app`）を、Supabase の **Authentication → URL Configuration** の **Site URL** と **Redirect URLs**（`https://xxxx.vercel.app/**`）に設定して保存します。

### Step 4. 【推奨】Supabase の自動スリープ防止（GitHub Actions）
1. 自分の GitHub リポジトリの **Settings → Secrets and variables → Actions** に、Repository secrets として `SUPABASE_URL` と `SUPABASE_ANON_KEY` を登録します。
2. **Actions** タブでワークフローを有効化し、**Keep Supabase Alive** の **Run workflow** で緑色のチェックがつけば完了です。

---

## モード3：【任意】外部AI連携（Muse等）＆ブックマークレット（＋約20〜30分）

同梱の Edge Function（`muse-board-api`）をデプロイすると、外部AIからの選考・オファー・ToDo更新と、ブックマークレットによるワンアクション取り込みが利用できます。

- **Muse 用システムプロンプト＆ブックマークレット実コード**：**[docs/muse-setup.md](./docs/muse-setup.md)**
- **セキュリティ境界**：`companies` / `offers` / `todos` のみを対象とし、**企業のログインID・パスワードメモ・ES本文は返却・操作しない設計**です。外部AI連携時は必ず各サービス側で**学習オプトアウト**を設定してください。

### 1. Edge Function のデプロイ
```sh
npx supabase login
npx supabase link --project-ref <自分のプロジェクトID>
npx supabase secrets set TARGET_USER_ID="<自分のUUID>" MUSE_API_KEY="<任意のランダム文字列>"
npx supabase functions deploy muse-board-api --no-verify-jwt
```

### 2. エンドポイント＆利用可能な7アクション
- **Endpoint**: `POST https://<自分のプロジェクトID>.supabase.co/functions/v1/muse-board-api`
- **Headers**: `Content-Type: application/json` / `x-api-key: <MUSE_API_KEY>`
- **Actions**: `list_companies` / `update_company` / `list_todos` / `add_todo` / `list_offers` / `add_offer` / `update_offer`

---

## ライセンス

MIT License
