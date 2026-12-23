# 就活ボード（Shukatsu Board）

就活中の**企業研究メモ・選考状況・マイページのID/パスワード・スケジュール・ToDo**を、1つの画面にまとめて管理できる就活管理アプリです。

まずは自分のパソコンだけで手軽にお試しできるほか、無料サービス（GitHub・Supabase・Vercel）を組み合わせることで、**パソコンとスマホのどちらからでも最新情報を見られる自分専用の就活サイト**を約30分で作ることができます。

> **配布時のサンプルデータについて**  
> 初回起動時は架空の企業3社、予定3件、ToDo 3件、ES 2件、オファー2件が表示されます。画面や比較機能を試すためのサンプルです。編集・削除した内容は保存され、リロードしてもサンプルが復活しません。Supabaseを使う場合は、DBに保存済みの内容が優先されます。

---

## このアプリを作った理由（コンセプト）

就活を進めていると、自分でエントリーした企業も逆求人サービス経由の企業もどんどん増えていき、次のような悩みが出てきがちです。

- 企業ごとのマイページURLや、ログインID・パスワードのメモがあちこちに散らかる
- 説明会・Webテスト・面接・ES締切などのスケジュールやタスク管理が追いつかなくなる
- 企業研究メモ・志望動機の軸・選考ステータスが別々のメモ帳やスプレッドシートに分かれてしまう

このアプリは、**「散らかりやすい就活の情報を1か所に集約すること」**を目的に作りました。  
検索や絞り込みボタンも**「検索窓」＋「絞り込み・並び替え」の2段だけ**にスッキリまとめているため、スマホで開いたときもすぐに企業一覧を確認できます。

---

## できること（主な機能）

### メイン機能
- **選考管理と企業データのひとまとめ管理**
  - 企業ごとのページで「選考状況（志望度・ステータス・マイページURL・ID/PWメモ・参加前後のメモ・志望動機の軸）」と「企業データ（事業内容・規模・勤務地など）」をタブで切り替えながら管理できます。
  - マイページURLを入力すると、選考ステータスも連動して自動で更新されます。
- **スケジュール＆ToDoの自動連動**
  - 企業ページに説明会・Webテスト・面接・ES締切などの予定を登録すると、スケジュール画面へ自動でまとまり、予定の見落としやタスク漏れを防ぎます。
- **多軸絞り込み＆気になる企業の横並び比較**
  - 「絞り込み」ボタンから、IT業界8カテゴリ・希望エリアの拠点有無・企業規模・選考状況・志望度・開発領域（アプリ・Web / クラウド・インフラ / データ・AI / 車載・組み込み）で細かく検索できます。
  - 気になる企業を最大3社までチェックすると、事業内容や勤務地などを横並びで比較できます。

### サブ機能・便利機能
- **逆求人オファーの整理＆ワンクリック取り込み**
  - TECH OFFER などの逆求人サービスから届いたオファーを、本命の企業一覧とは分けてメモ・整理できます。
  - ブラウザのブックマーク機能（ブックマークレット）を設定すると、開いているオファー画面から**ボタン1クリックで企業名やURLを自動取り込み**できます（モード3で設定可能）。
  - 選考に進むと決めた企業は、「承諾して企業一覧へ追加」ボタンを押すだけで、記入した調査データを引き継いだままメインの企業一覧へ移動できます。
- **AIとの面接・ES対策コピー＆外部AI連携**
  - 企業の基本情報・参加ログ・最新のESを、AIに貼り付けやすい形式（Markdown）でワンタップコピーできます。そのまま ChatGPT や Gemini に貼り付けて、想定質問やES添削の相談ができます。
  - さらに外部AI（Muse 等）と連携すれば、チャット経由で選考状況やToDoを自動更新することも可能です（完全任意）。
- **ES（エントリーシート）の添削履歴管理＆就活サイトリンク**
  - 「初稿 → 添削後 → 最終提出版」のように、ESの書き直し履歴を文字数カウント付きで残せます。また、サイドバーからマイナビ・キャリタス就活・TECH OFFER・LabBase へすぐアクセスできます。

---

## 3つの使い方（どれを選べばいい？）

目的に合わせて3つの使い方から選べます。**まずは「1. お試しモード」で画面を触ってみて、気に入ったら「2. クラウド同期モード」に進むのがおすすめ**です。

| 使い方 | こんな人におすすめ | 準備と目安時間 | データの保存場所 |
| :--- | :--- | :--- | :--- |
| **1. ローカル試用モード** | まずは自分のパソコンで画面や使い心地を試したい | コマンド3行のみ（約1〜5分） | お使いのパソコンのブラウザ内（※他端末とは同期されません） |
| **2. クラウド同期モード（おすすめ）** | **パソコンとスマホの両方でリアルタイム同期**して使いたい | 無料サービス3つを登録（約30分） | 専用のクラウドデータベース（無料枠） |
| **3. 外部AI・ワンクリック登録連携（任意）** | クラウド同期に加えて、**Muse等のAI連携**や**ブックマーク1クリック登録**も使いたい | モード2 ＋ 追加設定（＋約20〜30分） | 専用のクラウドデータベース（無料枠） |

> **外部AI連携（モード3）は使わなくても大丈夫です**  
> モード3は上級者向けの追加機能です。設定しなくても、就活ボードのすべての画面機能とパソコン・スマホ同期は問題なく使えます。外部AIを連携する場合は、個人情報保護のため**各AIサービス側で「入力データをAIの学習に使わない設定（オプトアウト）」を有効にしたうえで**ご利用ください。

---

## モード1：まずはパソコンで画面を試す（約1〜5分）

パソコンに **Node.js**（バージョン20以上）が入っていれば、難しい設定なしでそのまま起動できます。  
ターミナル（Windows の場合はコマンドプロンプトや PowerShell）を開き、以下のコマンドを1行ずつ実行してください。

```sh
git clone https://github.com/Codax1/shukatsu-board-template.git
cd shukatsu-board-template
npm install
npm run dev
```

実行後に表示される `http://localhost:5173` をブラウザ（Chrome など）で開くと、架空のサンプルデータが入った状態でアプリが起動します。

---

## モード2：パソコンとスマホで同期する環境を作る（おすすめ・約30分）

外出先ではスマホで予定やマイページを確認し、家ではパソコンで企業研究やES作成をするための本格運用手順です。以下の**3つの無料サービス**を組み合わせて作ります。

- **GitHub（ギットハブ）**：アプリのプログラムを自分専用にコピーして保管する場所
- **Supabase（スパベース）**：登録した企業データやログイン情報を安全に保存するデータベース
- **Vercel（バーセル）**：アプリをインターネット上に公開し、スマホやPCからアクセスできるようにするサービス

**Step 1〜3 まで終われば、パソコンとスマホの同期が使えるようになります。**（Step 4 は無料枠を快適に使い続けるためのおすすめ設定です）

---

### Step 1. テンプレートを自分の GitHub にコピーする

1. [GitHub](https://github.com/) にログイン（アカウントがない場合は無料登録）した状態で、このページ右上の緑色のボタン **「Use this template」→「Create a new repository」** をクリックします。
2. **Repository name** に好きな名前（例：`shukatsu-board`）を入力します。
3. 公開設定は **「Private（非公開）」** を選んで作成します（※自分だけの管理環境にするため非公開がおすすめです）。

---

### Step 2. Supabase でデータの保管庫とログインIDを作る

1. [Supabase](https://supabase.com/) にログイン（GitHubアカウントでそのままログインできます）し、**「New project」** から新しいプロジェクトを作成します。
   - **Region（地域）** は日本から近い `Northeast Asia (Tokyo)` を選ぶのがおすすめです。
2. **データを保存する箱（テーブル）を作る**
   - 画面左メニューの **「SQL Editor」** を開き、下のコードをすべてコピーして貼り付け、右下の **「Run」** ボタンを押します（緑色の「Success」が出ればOKです）。
   - ※この設定により、**ログインした本人以外は絶対にデータを見られないロック**も同時にかかります。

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

3. **自分専用のログインアカウントを作る**
   - 左メニューの **「Authentication」→「Users」** を開き、右上の **「Add user」→「Create new user」** をクリックします。
   - 自分がログインに使うメールアドレスとパスワードを入力し、**「Auto Confirm User」にチェックを入れた状態**で作成します（知らない人に勝手に登録されないよう、アプリ画面には新規登録ボタンを置いていません）。
4. **アプリと繋ぐための「URL」と「合言葉（APIキー）」をメモする**
   - 左メニュー下の歯車マーク **「Project Settings」** を開きます。
   - **「Data API」**（または API）画面に表示される **`Project URL`**（`https://xxxx.supabase.co`）をメモ帳にコピーします。
   - **「API Keys」**（または API）画面に表示される **`Publishable key`**（または `anon` `public` と書かれた公開用キー）をメモ帳にコピーします。
   - ⚠️ **`secret` や `service_role` と書かれたマスターキーは、絶対に次の Step 3 に貼り付けないでください。**

---

### Step 3. Vercel でネット上に公開する（ここまでで同期環境が完成！）

1. [Vercel](https://vercel.com/) にログイン（こちらも GitHub アカウントでログインできます）し、**「Add New...」→「Project」** をクリックします。
2. Step 1 で自分の GitHub にコピーしたリポジトリ（`shukatsu-board`）の横にある **「Import」** を押します。
3. **「Environment Variables（環境変数）」** をクリックして開き、Step 2 でメモした2つの値を登録します（これがアプリとデータベースを繋ぐ設定になります）。
   - 1つ目：Name に `VITE_SUPABASE_URL`、Value にメモした **Project URL** を貼り付けて Add
   - 2つ目：Name に `VITE_SUPABASE_ANON_KEY`、Value にメモした **Publishable / anon public キー** を貼り付けて Add
4. 一番下の **「Deploy」** ボタンを押して1〜2分待ちます。
5. 完了画面に表示される自分専用のURL（`https://xxxx.vercel.app`）をコピーし、Supabase の画面に戻って **「Authentication」→「URL Configuration」** を開き、以下のように貼り付けて **「Save」** します。
   - **Site URL**：`https://xxxx.vercel.app`
   - **Redirect URLs**：`https://xxxx.vercel.app/**`

以上でセットアップ完了です！パソコンでもスマホでも `https://xxxx.vercel.app` にアクセスし、Step 2 で作ったメールアドレスとパスワードでログインすると、リアルタイムでデータが同期されます。

---

### Step 4. 【推奨】7日間の自動停止を防ぐ設定（GitHub Actions）

Supabase の無料プランは、**7日間まったくアクセスがないとデータベースが一時停止（Pause）** になる仕組みがあります。同梱の自動アクセス機能（GitHub Actions）をオンにしておくと、就活を少し休んでいる期間もデータベースを動かし続けられます。

1. Step 1 で作った自分の GitHub リポジトリを開き、上部の **「Settings」** タブをクリックします。
2. 左メニューの **「Secrets and variables」→「Actions」** を開き、緑色の **「New repository secret」** ボタンから次の2つを登録します。
   - Name：`SUPABASE_URL` ／ Secret：Step 2 でメモした Project URL（`https://xxxx.supabase.co` ※末尾に `/` は付けない）
   - Name：`SUPABASE_ANON_KEY` ／ Secret：Step 2 でメモした Publishable / anon public キー
3. リポジトリ上部の **「Actions」** タブを開きます（有効化の確認ボタンが出ていたらクリックします）。
4. 左メニューの **「Keep Supabase Alive」** を選び、右側の **「Run workflow」** からテスト実行をして緑色のチェックマーク（✓）がつけば完了です。

---

## モード3：【任意】外部AI連携（Muse等）＆ワンクリック登録を追加する（＋約20〜30分）

このモードを設定すると、次の2つの便利な使い方ができるようになります。

1. **チャットAI（Muse 等）からの自動更新**：「届いた面接案内メールを貼り付けて、日程とToDoを追加してもらう」「気になるオファー企業の事業内容を調べてメモ欄にまとめてもらう」といった操作がチャットで完結します。
2. **ブックマーク1クリック登録**：TECH OFFER などの逆求人ページを開いた状態で、ブラウザのブックマークを1回押すだけで、就活ボードのオファー一覧へ企業名とURLが自動登録されます。

> **詳しいコピペ用手順書はこちら**  
> Muse に貼り付ける指示文（システムプロンプト）や、そのまま使えるブックマークレットのコードは **[docs/muse-setup.md](./docs/muse-setup.md)** にまとめています。

> **安全に使うための注意点**  
> - 連携用のプログラム（`muse-board-api`）は、企業の基本情報・オファー・ToDoのみを扱い、**マイページのログインID・パスワードやES本文は外部AIに一切渡さない設計**になっています。  
> - 外部AIサービスを利用する場合は、念のため**各AIサービス側の設定画面で「入力内容をAIの学習に使わない（オプトアウト）」設定を有効にしてから**ご利用ください。

### 1. Supabase に連携用プログラムを配置する

モード2のプロジェクトを用意した状態で、パソコンのターミナルから以下のコマンドを実行します。  
（`<自分のプロジェクトID>` は Project URL の `https://` と `.supabase.co` の間の英数字、`<自分のUUID>` は Supabase の **Authentication → Users** に表示されている英数字のID、`<任意のランダム文字列>` は自分で決めた長めのパスワードのような文字列を入れます）

```sh
npx supabase login
npx supabase link --project-ref <自分のプロジェクトID>
npx supabase secrets set TARGET_USER_ID="<自分のUUID>" MUSE_API_KEY="<任意のランダム文字列>"
npx supabase functions deploy muse-board-api --no-verify-jwt
```

### 2. AI側・ブックマークレット側の接続情報

- **接続先URL（Endpoint）**：`https://<自分のプロジェクトID>.supabase.co/functions/v1/muse-board-api`
- **認証ヘッダー（Headers）**：`Content-Type: application/json` と `x-api-key: <自分で決めた MUSE_API_KEY>`
- **主な対応操作**：企業・ToDo・オファーの一覧、追加、更新、論理削除、復元。イベントの追加・更新・論理削除・復元にも対応します。詳細は [docs/muse-setup.md](./docs/muse-setup.md) を参照してください。

具体的な設定方法は **[docs/muse-setup.md](./docs/muse-setup.md)** をご覧ください。

---

## ライセンス

MIT License


Muse API では `deletedAt` による論理削除と復元、`onlyDeleted` / `includeDeleted` による一覧絞り込み、イベントIDの自動補完、空文字による値のクリアに対応しています。企業情報は `scale`、`coreBusiness`、`recruitUrl`、`tohokuBase`、オファーの募集職種は `gradRoles28`（互換名 `recruitmentCourse`）を利用できます。
