# 就活ボード（Shukatsu Board）

就活中の**企業研究・選考状況・マイページ情報・スケジュール・ToDo**を1か所に集約できる就活管理ダッシュボードです。

環境変数なしで手軽にローカル試用できるほか、GitHub + Supabase + Vercel の無料枠を使えば、**PCとスマホでリアルタイム同期する自分専用の就活管理環境**を約30分で構築できます。

> **初期サンプルデータについて**  
> 起動直後から画面や絞り込み機能を試せるよう、架空のサンプルデータ（企業4社・オファー2件・ES1件・ToDo3件・スケジュール）が含まれています。不要なサンプルは画面上から自由に編集・削除できます。

---

## このアプリのコンセプト

就活を進めていると、自分でエントリーした企業も逆求人経由の企業も増えていき、次のような管理の難しさに直面しがちです。

- 企業ごとのマイページURLやログインID・パスワードメモがあちこちに散らかる
- 説明会・Webテスト・面接・ES締切などのスケジュール把握やタスク管理が追いつかない
- 企業研究メモ・志望動機の軸・選考ステータスが別々のツールに分断される

本アプリは、こうした**「散らかりやすい就活情報を1つのプラットフォームにまとめる」**ことを目的に設計しています。検索・絞り込みエリアも**「検索バー」＋「絞り込み（適用件数バッジ）／並び替え」の2段構成**に集約しており、スマホからでも開いた瞬間に企業一覧へアクセスできます。

---

## 主な機能

### メイン機能

- **選考管理・企業調査データの一元化**
  - 企業詳細モーダルで「選考管理（志望度・選考ステータス・マイページURL・ID/PWメモ・参加前メモ／参加後ログ／志望動機の軸）」と「企業調査データ」をタブで切り替えながらまとめて管理できます。
  - マイページURLを登録すると、選考ステータスも連動して更新されます。
- **スケジュール＆ToDoの自動連動**
  - 各企業に説明会・Webテスト・面接・ES締切などの選考イベントを登録すると、スケジュール画面へ自動で集約され、直近の予定把握やタスク漏れを防ぎます。
- **企業一覧の多軸絞り込み＆企業比較**
  - 「絞り込み」パネル内に、IT業界8カテゴリ（`独立系SIer` / `ユーザー系SIer` / `メーカー系SIer` / `ITコンサル・シンクタンク（日系）` / `外資系IT・コンサル` / `自社開発・Web/SaaS` / `データ分析・AI専門` / `SES・技術派遣` ＋自由入力）、希望エリア拠点、企業規模、選考状況、志望度、開発領域（`アプリ・Web` / `クラウド・インフラ` / `データ・AI` / `車載・組み込み` のOR絞り込み）をまとめて格納しています。
  - 気になる企業を最大3社までチェックし、事業内容・規模・勤務地・選考状況を横並びで比較できます。

### サブ機能・便利機能

- **逆求人オファー管理＆ブックマークレットによるワンアクション取り込み**
  - TECH OFFER などの逆求人オファーを、本命の企業一覧とは分けてメモ・整理できます。
  - ブラウザのブックマークレットを使えば、開いている逆求人オファー画面から**ワンクリック（ワンアクション）で企業名やオファー情報を自動取り込み**できます（`muse-board-api` デプロイ時に利用可能）。
  - 選考に進むと決めた企業は、「承諾して企業一覧へ追加」から調査データを引き継いだまま通常の企業一覧へ移行できます。
- **外部AI連携（AI壁打ちコピー＆Muse等のカスタムコネクター）**
  - 企業の基本情報・事業内容・参加ログ・最新ESをMarkdown形式でワンタップコピーし、ChatGPT や Gemini でそのまま面接対策やES添削ができます。
  - 同梱の Supabase Edge Function（`muse-board-api`）をデプロイすれば、外部AIアシスタントから企業情報・オファー・ToDoを安全に参照・更新できます（**完全任意**）。
- **エントリーシート（ES）管理・添削タイムライン**
  - 企業ごと・共通（ガクチカ／自己PRなど）ごとに、初稿 → 添削 → 最終提出版の履歴を文字数カウント付きで残せます。「この版をベースに次を作成」「初稿と最新を比較」にも対応しています。
- **主要就活サイトへのクイックアクセス**
  - サイドバーから定番の就活サイト（マイナビ・キャリタス就活・TECH OFFER・LabBase）へすぐ移動できます。

---

## 使い方の選び方（3つのモード）

利用スタイルに合わせて3段階から選べます。まずはローカルで試し、気に入ったらクラウド同期へ移行するのがスムーズです。

| モード | 特徴 | 必要な準備・目安時間 | データ保存先 |
| :--- | :--- | :--- | :--- |
| **1. ローカル試用モード** | 環境変数なしですぐ触れる（UI確認・PC単体利用向け） | `npm install` のみ（約1〜5分） | ブラウザの `localStorage` |
| **2. クラウド同期モード（おすすめ）** | **PC・スマホでリアルタイム同期**。就活ボードの基本運用はここまでで完結 | GitHub + Supabase + Vercel（約30分・無料枠） | Supabase (PostgreSQL) |
| **3. 外部AI・ブックマークレット連携モード（任意）** | クラウド同期に加え、**Muse等のAI連携**や**ブックマークレットによるワンアクション取り込み**を利用可能 | モード2 ＋ Supabase Edge Functions 設定（＋約20〜30分） | Supabase (PostgreSQL) |

> **外部AI連携（Muse等）について**  
> モード3は**完全に任意**の拡張機能です。未設定のままでも就活ボード本体とPC・スマホ同期はすべて利用できます。外部AIサービスを連携する場合は、個人情報保護のため**各AIサービス側の学習データ利用設定（オプトアウト）を確認・有効化したうえで**ご利用ください。

---

## 技術スタック・ディレクトリ構成

- **Frontend**: React / TypeScript / Vite / Tailwind CSS / Lucide Icons
- **Backend / Auth / DB / API**: Supabase（PostgreSQL + Row Level Security + Edge Functions / Deno）
- **Hosting**: Vercel
- **Automation（推奨）**: GitHub Actions（Supabase 無料枠のスリープ防止）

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
│           └── index.ts           # 外部AI・ブックマークレット連携用 Edge Function
├── .env.example                   # 環境変数テンプレート
├── package.json
└── vite.config.ts
```

---

## モード1：ローカルで試す（約1〜5分）

Node.js 20 以上があれば、環境変数を設定しなくてもローカル保存モードですぐ起動できます。

```sh
git clone https://github.com/Codax1/shukatsu-board-template.git
cd shukatsu-board-template
npm install
npm run dev
```

ブラウザで `http://localhost:5173` を開くとサンプルデータが入った状態で起動します。

<details>
<summary>ローカル開発から Supabase に接続する場合（任意）</summary>

`.env.example` をコピーして `.env.local` を作成し、ご自身の Supabase 接続情報を設定します。

```sh
cp .env.example .env.local
```

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

※ 接続情報を含む `.env` / `.env.local` は公開リポジトリへコミットしないでください（`.gitignore` で除外されています）。

</details>

---

## モード2：クラウド同期環境のセットアップ手順（おすすめ・約30分）

**Step 1〜3（GitHub + Supabase + Vercel）までで、PC・スマホ同期の最低限の運用環境が完成します。**  
Step 4（GitHub Actions）は無料枠で安定運用するための推奨設定です。

### Step 1. テンプレートを自分の GitHub に複製

1. このリポジトリ右上の緑色のボタン **「Use this template」→「Create a new repository」** をクリックします。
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
   - ※ `secret` / `service_role` キーはフロントエンドへ設定しないでください。

---

### Step 3. Vercel にデプロイ（ここまでで基本のクラウド同期が完了）

1. [Vercel](https://vercel.com/) にログインし、**「Add New...」→「Project」** から Step 1 で作成した自分のリポジトリを Import します。
2. **Environment Variables** を開き、Step 2 で控えた2つの環境変数を登録します。
   - `VITE_SUPABASE_URL` = あなたの Project URL（`https://xxxx.supabase.co`）
   - `VITE_SUPABASE_ANON_KEY` = あなたの Publishable / anon public キー
3. ビルド設定（Framework Preset: `Vite` / Build Command: `npm run build` / Output Directory: `dist`）のまま **Deploy** をクリックします。
4. デプロイ完了後、発行された本番 URL（`https://xxxx.vercel.app`）をコピーし、Supabase の **Authentication → URL Configuration** を開いて以下を設定し **Save** します。
   - **Site URL**：`https://xxxx.vercel.app`
   - **Redirect URLs**：`https://xxxx.vercel.app/**`

これで PC・スマホのブラウザから本番 URL にログインしてリアルタイム同期が利用できます。

---

### Step 4. 【推奨】Supabase の自動スリープ防止設定（GitHub Actions）

Supabase の無料プランは **7日間アクセスがないとプロジェクトが一時停止（Pause）** になります。`.github/workflows/keep-alive.yml` を有効にしておくと、定期的に軽量アクセスを送りデータベースを稼働状態に保てます。

1. Step 1 で作成した自分の GitHub リポジトリで、**Settings → Secrets and variables → Actions** を開きます。
2. **New repository secret** から以下の2つを **Repository secrets** に登録します。
   - `SUPABASE_URL`：`https://xxxx.supabase.co`（※末尾の `/` や `/rest/v1/` は付けない）
   - `SUPABASE_ANON_KEY`：Step 2 で控えた Publishable / anon public キー
3. リポジトリ上部の **Actions** タブを開きます（テンプレート複製直後は無効になっている場合があるため、有効化ボタンが表示されていたらクリックします）。
4. 左メニューの **Keep Supabase Alive** を選び、**Run workflow** から手動テストを実行して緑色のチェックマーク（✓）が出れば設定完了です。

---

## モード3：【任意】外部AI連携（Muse等）＆ブックマークレット連携（＋約20〜30分）

必須ではありませんが、同梱の Edge Function（`muse-board-api`）をデプロイすると、次の2つの便利機能を追加できます。

1. **外部AIアシスタント連携（Muse / Custom GPTs / Claude / Gemini 等）**：チャットから選考状況・イベント・ToDo・オファー情報を参照・更新できます。
2. **ブックマークレットによるワンアクション取り込み**：ブラウザで開いている逆求人オファー画面から、ブックマークを1クリックするだけでオファー一覧へ登録できます。

> **プライバシーとセキュリティ境界について**  
> - `muse-board-api` は `shukatsu_store` の `companies` / `offers` / `todos` のみを対象とし、**企業のログインID・パスワードメモ・ES本文は返却・操作しない仕様**になっています。  
> - 外部AIサービス（Muse等）と連携する場合は、**必ず各AIサービス側で学習データ利用のオプトアウト（モデル学習に使用しない設定）を行ったうえで**運用してください。AI連携を使いたくない場合は、このセクションを丸ごとスキップして問題ありません。

### 1. Supabase CLI でシークレット設定とデプロイ

モード2の Step 2 で作成した Supabase プロジェクトにリンクした状態で、リポジトリのルートから実行します。`TARGET_USER_ID` は Supabase の **Authentication → Users** で確認できるご自身の UUID、`MUSE_API_KEY` は十分に長い任意のランダム文字列を設定してください。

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
| `list_todos` | `{"action":"list_todos"}` | 未完了 ToDo を返します。完了済みも含める場合は `{"action":"list_todos","include_done":true}` を送ります。 |
| `add_todo` | `{"action":"add_todo","company":"企業名","title":"面接の質問を準備","dueDate":"2026-06-08","priority":"通常"}` | ToDo を1件追加します。同じ企業・タイトルの未完了 ToDo があれば重複追加をスキップします。 |
| `list_offers` | `{"action":"list_offers"}` | オファー一覧の企業名・ステータス・判断材料データ（企業規模・主力事業・開発領域・募集職種・勤務地・メモ）を返します。 |
| `add_offer` | `{"action":"add_offer","companyName":"株式会社サンプル","source":"TECH OFFER","summary":"エンジニア職のオファー"}` | 新規オファーを1件追加します（同一企業名の重複登録は自動でスキップします）。 |
| `update_offer` | `{"action":"update_offer","companyName":"株式会社サンプル","companyScale":"中堅","devDomain":"アプリ・Web","workLocation":"東京本社"}` | `id` または `companyName` で対象オファーを特定し、`companyScale`, `coreBusiness`, `devDomain`, `gradRoles28`, `workLocation`, `researchNote`, `status` などの指定項目のみを更新します。 |

### 4. ブックマークレットで逆求人オファーをワンアクション取り込みする

Edge Function の `add_offer` アクションをブラウザのブックマークレットから呼び出すことで、開いているオファー画面から企業名・URL・概要をワンクリックでオファー一覧へ登録できます。

1. ブラウザのブックマークバーに新しいブックマークを作成し、URL欄に以下のようなスクリプト（`<自分のプロジェクトID>` と `<自分のMUSE_API_KEY>` を自分の環境に合わせて差し替えたもの）を登録します。

```javascript
javascript:(()=>{const u='https://<自分のプロジェクトID>.supabase.co/functions/v1/muse-board-api';const k='<自分のMUSE_API_KEY>';const name=prompt('登録する企業名',document.title.split(/[|\-｜]/)[0].trim());if(!name)return;fetch(u,{method:'POST',headers:{'Content-Type':'application/json','x-api-key':k},body:JSON.stringify({action:'add_offer',companyName:name,source:location.hostname,summary:location.href})}).then(r=>r.json()).then(()=>alert('オファー一覧に登録しました: '+name)).catch(()=>alert('登録に失敗しました'));})();
```

2. 逆求人サイト（TECH OFFER など）のオファー詳細画面を開いた状態でブックマークをクリックし、企業名を確認して OK を押すだけで登録が完了します（同一企業名の重複登録は API 側で自動スキップされます）。

> ※ API キーを含むブックマークレットは、ご自身のPCブラウザ内のみで管理し、他人と共有しないでください。

### 5. AIアシスタントのおすすめ運用ルール（承認制）

AI アシスタントのシステムプロンプトには、**「参照系（`list_*`）はそのまま実行してよいが、書き込み系（`update_*` / `add_*`）は変更内容を提示してユーザーの承認を得てから実行する」**ルールを入れておくと安全に運用できます。

---

## ライセンス

MIT License
