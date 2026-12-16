# 就活ボード（Shukatsu Board）

逆求人オファーの一次スクリーニングから、本命企業の企業研究・選考状況・スケジュール・ToDo・エントリーシート（ES）の添削履歴までを1つに集約できる就活管理ダッシュボードです。

環境変数なしでローカル試用できるほか、Supabase + Vercel にデプロイすれば**PCとスマホでリアルタイム同期する自分専用の就活管理環境**を無料枠で構築できます。

> **初期サンプルデータについて**  
> 本テンプレートには、起動直後からUIや絞り込み機能を試せるよう**架空のサンプルデータ（企業4社・オファー2件・ES1件・ToDo3件・スケジュール）**が含まれています。不要なサンプルデータは画面上から自由に編集・削除できます。

---

## このアプリの設計コンセプト

就活では「逆求人サービスから届いたオファーをすべて本命リストに入れてしまい、選考管理画面が散らかる」という課題が起きがちです。  
本アプリでは **「オファー一覧（一次スクリーニング）」** と **「企業一覧（本命の選考管理）」** を意図的に分離し、受けると決めた企業だけを調査データごと昇格させるワークフローを採用しています。

また、検索・絞り込みエリアは**「検索バー」＋「絞り込み（適用件数バッジ）／並び替え」の2段構成**に集約しており、スマホ画面でも開いた瞬間に企業カードへアクセスできます。

---

## 主な機能

- **逆求人オファー一覧＆一次スクリーニング**
  - TECH OFFER などの逆求人サービスから届いたオファーを本命リストと分けて管理できます。
  - 各カードに「企業規模・主力事業・開発領域の比重・募集職種/採用コース・主な勤務地・懸念点メモ」を構造化して表示。
  - **「承諾して企業一覧へ追加」**を押すと、蓄積した調査データを引き継いだままメインの選考管理リストへ昇格できます。
- **企業一覧・多軸絞り込み＆企業比較**
  - 検索バー直下の「絞り込み」パネル内に、IT業界8カテゴリ（`独立系SIer` / `ユーザー系SIer` / `メーカー系SIer` / `ITコンサル・シンクタンク（日系）` / `外資系IT・コンサル` / `自社開発・Web/SaaS` / `データ分析・AI専門` / `SES・技術派遣` ＋自由入力）、希望エリア拠点、企業規模、選考状況、志望度、開発領域（`アプリ・Web` / `クラウド・インフラ` / `データ・AI` / `車載・組み込み` のOR絞り込み）をまとめて格納しています。
  - 気になる企業を最大3社までチェックし、事業内容・規模・勤務地・選考状況を横並びで比較できます。
- **選考管理・企業調査データの一元化**
  - 企業詳細モーダルで「選考管理（志望度・ステータス・マイページURL・ID/PWメモ・参加前メモ／参加後ログ／志望動機の軸）」と「企業調査データ」をタブで切り替えながら管理できます。
  - マイページURLを登録すると、選考ステータスも連動して更新されます。
- **スケジュール＆ToDoの自動連動**
  - 各企業に説明会・Webテスト・面接・ES締切などの選考イベントを登録すると、スケジュール画面へ自動集約され、タスク漏れを防ぎます。
- **エントリーシート（ES）管理・添削タイムライン**
  - 企業ごと・共通（ガクチカ／自己PRなど）ごとに、**初稿 → 添削 → 最終提出版**の履歴をリアルタイム文字数カウント付きで管理できます。
  - 「この版をベースに次を作成」や「初稿と最新を比較」にも対応しています。
- **AI壁打ち用ワンタップコピー＆外部AI連携**
  - 企業の基本情報・事業内容・参加ログ・最新ESをMarkdown形式で一括コピーし、ChatGPT や Gemini へそのまま貼り付けて面接対策やES添削ができます。
  - 同梱の Supabase Edge Function（`muse-board-api`）を使えば、外部AIアシスタントから企業調査データやオファー情報、ToDoを安全に読み書きできます。
- **主要就活サイトへのクイックアクセス**
  - サイドバーから定番の就活サービス（マイナビ・キャリタス就活・TECH OFFER・LabBase）へすぐ移動できます。

---

## 動作モードの選び方

用途に合わせて2つの使い方を選べます。

| モード | 向いている用途 | 必要な準備 | データ保存先 |
| :--- | :--- | :--- | :--- |
| **ローカル試用モード** | まずUIを触って試したい・PC単体で使いたい | `npm install` のみ（約1分） | ブラウザの `localStorage` |
| **クラウド同期モード** | PCとスマホでリアルタイム同期したい・AI連携したい | GitHub + Supabase + Vercel（約5〜10分・無料枠） | Supabase (PostgreSQL) |

---

## 技術スタック

- **Frontend**: React / TypeScript / Vite / Tailwind CSS / Lucide Icons
- **Backend / Auth / DB / API**: Supabase（PostgreSQL + Row Level Security + Edge Functions / Deno）
- **Hosting**: Vercel
- **Automation**: GitHub Actions（Supabase 無料枠のスリープ防止）

### ディレクトリ構成

```text
├── public/
│   ├── todos.json                 # 初期サンプルToDoデータ
│   └── 企業調査用リスト.xlsx        # 初期サンプル企業データ（4社）
├── src/
│   ├── App.tsx                    # メインUI・状態管理・絞り込みロジック
│   ├── style.css                  # PC・スマホ両対応スタイル定義
│   ├── main.tsx                   # エントリーポイント
│   └── lib/
│       └── supabase.ts            # Supabase クライアント初期化
├── supabase/
│   └── functions/
│       └── muse-board-api/
│           └── index.ts           # 外部AI連携用 Edge Function
├── .env.example                   # 環境変数テンプレート
├── package.json
└── vite.config.ts
```

---

## クイックスタート（ローカルで試す・約1分）

Node.js 20 以上がインストールされた環境で実行してください。環境変数を設定しなくても、そのままブラウザローカル保存モードで起動します。

```sh
git clone https://github.com/Codax1/shukatsu-board-template.git
cd shukatsu-board-template
npm install
npm run dev
```

ブラウザで `http://localhost:5173` を開くとサンプルデータが入った状態で起動します。

### ビルド確認

```sh
npm run build
```

### ローカルから Supabase に接続する場合（任意）

`.env.example` をコピーして `.env.local` を作成し、ご自身の Supabase 接続情報を記入します。

```sh
cp .env.example .env.local
```

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

> **注意**：接続情報を含む `.env` / `.env.local` ファイルは絶対に公開リポジトリへコミットしないでください（`.gitignore` により除外されています）。

---

## 自分専用クラウド環境のセットアップ手順（約5〜10分）

PCとスマホでリアルタイム同期する本番環境を、Supabase と Vercel の無料枠で構築する手順です。

### Step 1. このテンプレートを自分の GitHub に複製

1. リポジトリ右上の緑色のボタン **「Use this template」→「Create a new repository」** をクリックします。
   - Repository name：`shukatsu-board` など任意
   - 公開設定：**Private（非公開）** を推奨
2. 作成したリポジトリを Step 3 の Vercel デプロイで使用します。

---

### Step 2. Supabase の準備（データベース＆認証）

1. [Supabase](https://supabase.com/) にログインし、新しいプロジェクトを作成します（Region は `Northeast Asia (Tokyo)` 推奨）。
2. 左メニューの **SQL Editor** を開き、以下の SQL を貼り付けて **Run** を実行します（ログインユーザーごとにデータを隔離するテーブルと RLS ポリシーを作成します）。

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
   - 自分のメールアドレスとパスワードを入力し、**「Auto Confirm User」にチェックを入れた状態**で作成します（不正登録防止のため、アプリ側に新規サインアップ画面は設けていません）。
4. **Project URL と API キーの取得**
   - **Project Settings → Data API**（または API）から **`Project URL`**（`https://xxxx.supabase.co`）を控えます。
   - **Project Settings → API Keys**（または API）から **`Publishable key`**（`sb_publishable_...` または `anon` `public` キー `eyJ...`）を控えます。
   - ※ `secret` / `service_role` キーは絶対にフロントエンドへ設定しないでください。

---

### Step 3. Vercel にデプロイ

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

Supabase の無料プランは **7日間アクセスがないとプロジェクトが一時停止（Pause）** になります。`.github/workflows/keep-alive.yml` を有効にすると、定期的に軽量アクセスを送りデータベースを稼働状態に保てます。

1. Step 1 で作成した自分の GitHub リポジトリで、**Settings → Secrets and variables → Actions** を開きます。
2. **New repository secret** から以下の2つを **Repository secrets** に登録します。
   - `SUPABASE_URL`：`https://xxxx.supabase.co`（※末尾の `/` や `/rest/v1/` は付けない）
   - `SUPABASE_ANON_KEY`：Step 2 で控えた Publishable / anon public キー
3. リポジトリ上部の **Actions** タブを開きます（テンプレートから複製した直後は無効化されている場合があるため、有効化ボタンが表示されていたらクリックします）。
4. 左メニューの **Keep Supabase Alive** を選び、**Run workflow** から手動テストを実行して緑色のチェックマーク（✓）が出れば完了です。

---

## 外部AI連携（Muse / カスタムコネクター）セットアップ

外部の AI アシスタント（Custom GPTs / Claude / Gemini / Muse 等）から、自分の就活ボードの企業情報・オファー情報・ToDo を参照・更新できます。

**セキュリティ境界の設計**：Edge Function（`muse-board-api`）は `shukatsu_store` の `companies` / `offers` / `todos` のみを対象とし、**企業のログインID・パスワードメモ・ES本文は一切返却・操作しない仕様**になっています。

### 1. Supabase CLI でシークレット設定とデプロイ

Step 2 で作成した Supabase プロジェクトにリンクした状態で、リポジトリのルートから実行します。`TARGET_USER_ID` は Supabase の **Authentication → Users** で確認できるご自身の UUID、`MUSE_API_KEY` は十分に長い任意のランダム文字列を設定してください。

```sh
npx supabase login
npx supabase link --project-ref <自分のプロジェクトID>
npx supabase secrets set TARGET_USER_ID="<自分のUUID>" MUSE_API_KEY="<任意のランダム文字列>"
npx supabase functions deploy muse-board-api --no-verify-jwt
```

> ※ `SUPABASE_URL` と `SUPABASE_SERVICE_ROLE_KEY` は Edge Function 実行環境で自動的に利用されます。Service Role キーをブラウザや公開ソース、AI コネクター側へ設定しないでください。

### 2. エンドポイント仕様

- **Method**: `POST`
- **Endpoint**: `https://<自分のプロジェクトID>.supabase.co/functions/v1/muse-board-api`
- **Headers**:
  - `Content-Type: application/json`
  - `x-api-key: <自分が設定した MUSE_API_KEY>`
- **Body**: `{"action": "..."}` を含む JSON

### 3. 利用可能な7アクション

| `action` | 送信する JSON の例 | 動作 |
| :--- | :--- | :--- |
| `list_companies` | `{"action":"list_companies"}` | 登録企業の基本情報・ステータス・イベント・参加前メモを返します（ID/PWやES本文は含みません）。 |
| `update_company` | `{"action":"update_company","id":"企業ID","status":"面接中","schedule":"次回面接 6/10"}` | `id` または `name` で既存企業を指定し、`status`, `schedule`, `preEventMemo`, `mypage`, `add_event` や企業調査データを部分更新します。`append_memo:true` で既存メモへの追記に対応。`mypage` は `https://` URL のみ許可。`add_event` は同一イベントの重複登録を防ぎます。 |
| `list_offers` | `{"action":"list_offers"}` | オファー一覧の企業名・ステータス・判断材料データ（企業規模・主力事業・開発領域・募集職種・勤務地・メモ）を返します。 |
| `add_offer` | `{"action":"add_offer","companyName":"株式会社サンプル","source":"TECH OFFER","summary":"エンジニア職のオファー"}` | 新規オファーを1件追加します（同一企業名の重複登録は自動でスキップします）。 |
| `update_offer` | `{"action":"update_offer","companyName":"株式会社サンプル","companyScale":"中堅","devDomain":"アプリ・Web","workLocation":"東京本社"}` | `id` または `companyName` で対象オファーを特定し、`companyScale`, `coreBusiness`, `devDomain`, `gradRoles28`, `workLocation`, `researchNote`, `status` などの指定項目のみを更新します。 |
| `list_todos` | `{"action":"list_todos"}` | 未完了 ToDo を返します。完了済みも含める場合は `{"action":"list_todos","include_done":true}` を送ります。 |
| `add_todo` | `{"action":"add_todo","company":"企業名","title":"面接の質問を準備","dueDate":"2026-06-08","priority":"通常"}` | ToDo を1件追加します。同じ企業・タイトルの未完了 ToDo があれば重複追加をスキップします。 |

### 4. おすすめの運用ルール（承認制）

AI アシスタントのシステムプロンプトには、**「参照系（`list_*`）はそのまま実行してよいが、書き込み系（`update_*` / `add_*`）は変更内容を提示してユーザーの承認を得てから実行する」**ルールを入れておくと安全に運用できます。

---

## よくある質問・運用メモ

- **ローカル試用時にサンプルデータを初期状態へ戻したい**
  - ブラウザでアプリを開いた状態で検証ツール（Chrome の場合は `Command + Option + I` / `F12`）の **Console** タブを開き、`localStorage.clear(); location.reload();` を実行すると初期サンプル状態に戻ります。
- **研究室や友人グループで1つの環境を共有したい**
  - Supabase の **Authentication → Users** からメンバー分のアカウントを追加すれば、1つの Vercel URL を複数人で共有できます。Row Level Security（RLS）により、ログインユーザー同士で互いのデータが閲覧されることはありません。
  - ※ただし、Supabase プロジェクトの管理者（作成者）だけは管理ダッシュボードから全データを閲覧できるため、完全に個人で閉じたい場合は各自でテンプレートから環境を構築してください。
- **パスワードメモの取り扱いについて**
  - 企業マイページのログインID・パスワードメモ欄は利便性向上のための補助機能です。重要度の高い認証情報は専用パスワードマネージャーとの併用を推奨します。

---

## ライセンス

MIT License
