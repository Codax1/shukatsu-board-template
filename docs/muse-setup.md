# 外部AI連携（Muse）＆1クリック登録ボタン設定ガイド

就活ボード（クラウド同期版）と、**外部のAIアシスタント（Muse / Custom GPTs / Claude 等）**および**ブラウザの1クリック登録ボタン（ブックマークレット）**を連携させるための手順書です。

---

## これを設定すると何ができる？

1. **チャットAIに就活ボードの更新をお願いできる**
   - 例：「届いた面接案内メールを貼り付けるので、選考状況と日程とToDoを追加して」
   - 例：「オファーが来たこの企業の事業内容と勤務地を調べて、メモ欄にまとめておいて」
2. **逆求人サイトから1クリックでオファー登録ができる**
   - TECH OFFER や LabBase などで気になるオファー画面を開いたまま、ブラウザのブックマークを1回押すだけで、就活ボードの「オファー一覧」へ企業名やURLが自動で保存されます。

> **プライバシーと安全性について**  
> - 就活ボード側の連携プログラム（`muse-board-api`）は、企業の基本情報・オファー・ToDoのみを扱い、**マイページのログインID・パスワードやES本文は外部AIへ一切渡さない仕組み**になっています。  
> - 外部AIサービスを使う場合は、個人情報保護のため、**必ず各AIサービス側の設定画面で「入力内容をAIの学習に使わない（オプトアウト）」設定を有効にしてから**ご利用ください。

---

## 始める前に：メモ帳に控えておく2つの値

このガイドの途中で、以下の2つを自分の値に書き換える場面があります。先にメモ帳へ控えておくとスムーズです。

1. **Supabase のプロジェクトID**
   - Supabase の **Project Settings → Data API** に表示されている `Project URL`（`https://〇〇〇〇.supabase.co`）の、**`〇〇〇〇` の部分の英数字**です。
2. **自分で決めた API キー（`MUSE_API_KEY`）**
   - `README.md` のモード3で `npx supabase secrets set MUSE_API_KEY="..."` を実行したときに、自分で設定したランダムな英数字の合言葉です。

---

## 1. AIアシスタント（Muse 等）に連携設定をする

Muse や Custom GPTs など、外部API（カスタムコネクター / Actions）を接続できるAIツールで設定します。

### ① AI側の接続先設定に入力する情報
AIツールの「カスタムコネクター」や「API接続設定」の画面で、以下を入力します。

- **接続先URL（Endpoint）**：`https://<自分のプロジェクトID>.supabase.co/functions/v1/muse-board-api`
- **通信方法（Method）**：`POST`
- **認証ヘッダー（Headers）**：
  - `Content-Type`: `application/json`
  - `x-api-key`: `<自分で決めたAPIキー>`

### ② AIに「動き方のルール（システムプロンプト）」を覚えさせる
AI側の「システムプロンプト（System Prompt / Custom Instructions）」欄に、下の枠内の文章をすべてコピーして貼り付けてください。  
※勝手にデータを書き換えられないよう、**「変更・追加・削除・復元の前に必ず確認をとる（承認制）」**ルールを組み込んであります。

```text
あなたはユーザーの就職活動を支援する専属アシスタントです。
接続されている「就活ボード API（muse-board-api）」を使い、企業研究・選考状況・スケジュール・ToDo・逆求人オファーの管理をサポートします。

## 基本ルール（承認制）
1. 情報の確認・一覧取得（list_companies / list_todos / list_offers（通常は削除済みを除外））は、ユーザーの依頼に応じて自律的に実行してよい。
2. データの追加・書き換え（update_company / add_company / add_todo / update_todo / complete_todo / uncomplete_todo / add_offer / update_offer / delete_company / restore_company / delete_todo / restore_todo / delete_offer / restore_offer）を実行する前は、必ず「対象企業・変更項目・登録内容」を箇条書きで提示し、ユーザーの許可（承認）を得てから実行すること。
3. 実行後は、更新が完了した内容を簡潔に報告すること。

## セキュリティ境界
- 企業のログインID・パスワード・ES本文はAPI経由では扱わない。ユーザーから共有された場合も、ボードのメモ欄へパスワード等を書き込まないこと。
- 企業・ToDo・オファーの追加、更新、論理削除、復元が可能です。削除・復元は承認後に実行し、復元対象を事前に確認すること。

## 場面ごとの振る舞い
### A. 選考メール・日程調整の共有を受けたとき
1. list_companies と list_todos で現在のステータスと既存イベントを確認する。
2. メールから「ステータス変更」「選考イベント追加（日付・イベント名・種別）」「次回までのToDo」を抽出する。
3. 変更案を提示し、承認後に update_company と add_todo を実行する。

### B. 逆求人オファーの選別・企業調査を頼まれたとき
1. list_offers で対象オファーの現状を確認する。
2. 企業規模（companyScale）・主力事業（coreBusiness）・開発領域（devDomain）・募集職種（gradRoles28 / recruitmentCourse）・勤務地（workLocation）・懸念点メモ（researchNote）を整理する。
3. 更新案を提示し、承認後に update_offer で保存する（新規登録は add_offer）。

### C. 予定・タスク整理を頼まれたとき
1. list_companies と list_todos を突き合わせ、直近の締切・面接予定を時系列で一覧化する。
2. 準備漏れがありそうなイベントがあれば、追加すべきToDoを提案する。
```

---

## 2. オファーを1クリックで登録する「ブックマークレット」を作る

**ブックマークレット**とは、ブラウザの「お気に入り（ブックマーク）」に小さなプログラムを登録し、開いているページからボタン1つで便利機能を実行する仕組みです。

### ステップ1：コード内の2か所を自分の値に書き換える
下の長い1行コードをメモ帳にコピーし、先頭付近にある次の2か所だけを自分の値に書き換えてください（前後の `"` は消さないように注意してください）。

- `<自分のプロジェクトID>` → メモした Supabase のプロジェクトID
- `<自分で決めたAPIキー>` → メモした `MUSE_API_KEY`

```javascript
javascript:(async()=>{const EP="https://<自分のプロジェクトID>.supabase.co/functions/v1/muse-board-api",KEY="<自分で決めたAPIキー>",h=location.hostname,src=h.includes("techoffer")?"TECH OFFER":h.includes("labbase")?"LabBase":h.includes("mynavi")?"マイナビ":h.includes("career-tasu")?"キャリタス就活":h,def=(document.title||"").replace(/\s*[\|｜\-–—].*$/,"").trim(),name=prompt("登録する企業名を確認してください",def);if(!name||!name.trim())return;const sel=(window.getSelection?window.getSelection().toString():"").trim(),url=/^https:\/\//i.test(location.href)?location.href:"";try{const r=await fetch(EP,{method:"POST",headers:{"Content-Type":"application/json","x-api-key":KEY},body:JSON.stringify({action:"add_offer",companyName:name.trim(),source:src,summary:sel.slice(0,500),url})}),d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||r.status);alert(d.duplicate?"すでに登録済みです: "+name.trim():"就活ボードに登録しました: "+name.trim())}catch(e){alert("登録に失敗しました: "+e.message)}})();
```

### ステップ2：ブラウザのブックマークバーに登録する
1. ブラウザ（Chrome / Edge など）の上部にブックマークバーが表示されていない場合は、キーボードで **`Command + Shift + B`**（Windows は **`Ctrl + Shift + B`**）を押して表示させます。
2. ブックマークバーの空いている場所を右クリックし、**「ページを追加...」**（または「ブックマークを追加」）を選びます。
3. 次のように入力して **「保存」** を押します。
   - **名前**：`就活ボードへオファー登録`（わかりやすい名前でOK）
   - **URL**：ステップ1で書き換えた `javascript:(async()=>{...})();` の1行コードを貼り付け

### ステップ3：実際の使い方
1. TECH OFFER や LabBase、企業の採用ページなどを開いた状態で、ブックマークバーに追加した **「就活ボードへオファー登録」** をクリックします。
2. 画面上部に「登録する企業名を確認してください」という入力窓が出るので、企業名を確認して **「OK」** を押すと、就活ボードの「オファー一覧」へ即座に保存されます。
   - **小技**：ページ内の募集職種やオファー文面をマウスでドラッグ選択してからボタンを押すと、選んだ文章も自動でメモ欄（概要）に入ります。
   - すでに同じ企業名・同じサイトで登録済みの場合は、二重登録にならず「すでに登録済みです」と教えてくれます。

> **うまく動かないとき（セキュリティ制限について）**  
> 一部の就活サイトでは、サイト側の強いセキュリティ制限により、ページ上からのデータ送信がブラウザにブロックされることがあります。クリックしても反応しない・エラーが出るサイトの場合は、ページのURLやオファー文面をコピーして Muse に貼り付け、「オファー一覧に追加して」と頼めば同じように登録できます。


## API の追加機能（現行実装）

- 企業一覧は `list_companies`、ToDo は `list_todos`、オファーは `list_offers`。一覧は通常、削除済み項目を除外します。`includeDeleted: true` で削除済みも含め、`onlyDeleted: true` で削除済みだけを取得できます。ToDo は既定で未完了のみです（`include_done: true` で完了済みも含む）。
- `delete_company` / `delete_todo` / `delete_offer` は `deletedAt` を設定する論理削除です。各 `restore_*` は `deletedAt: null` にして復元します。対象指定には通常 `id` を使います（オファー削除は `companyName` も可）。
- 企業の作成・更新では `scale`、`coreBusiness`、`recruitUrl`、`tohokuBase` を扱います。企業更新の値に空文字を指定すると既存値をクリアできます。
- 選考イベントは企業更新時に `add_event` で追加または同日・同名イベントを更新できます。API が `id` を自動補完します。`update_event: {id, ...}`、`delete_event: {id}`、`restore_event: {id}` で更新・論理削除・復元します。イベントの日付クリアには `date: ""` を指定できます。
- `update_todo` と `update_offer` は更新フィールドの空文字で値をクリアできます。オファーの募集職種は `gradRoles28` を使用でき、互換性のため `recruitmentCourse` も受け付けます。
