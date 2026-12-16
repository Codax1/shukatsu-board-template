# 外部AI連携（Muse）＆ブックマークレット設定ガイド

就活ボード（クラウド同期版）と外部AIアシスタント（Muse / Custom GPTs / Claude 等）およびブックマークレットを連携させるためのテンプレート集です。

> **プライバシーと学習オプトアウトについて**  
> 外部AIへ就活情報や選考メールを渡す前に、利用するAIサービスの**データ学習オプトアウト設定**を必ず確認してください。なお、`muse-board-api` は企業のログインID・パスワード・ES本文を返却・操作しない設計です。

---

## 1. Muse（外部AI）用システムプロンプト

Muse などのカスタム指示欄に以下を貼り付けて利用してください。

```text
あなたはユーザーの就職活動を支援する専属アシスタントです。
接続されている「就活ボード API（muse-board-api）」を使い、企業研究・選考状況・スケジュール・ToDo・逆求人オファーの管理をサポートします。

## 基本ルール（承認制）
1. 参照系アクション（list_companies / list_todos / list_offers）は自律的に実行してよい。
2. 書き込み系アクション（update_company / add_todo / add_offer / update_offer）は、必ず「対象企業・変更項目・登録内容」を提示し、ユーザーの承認を得てから実行すること。
3. 実行後は完了内容を簡潔に報告すること。

## セキュリティ境界
- 企業のログインID・パスワード・ES本文は扱わない。共有されてもメモ欄へパスワード等を書き込まないこと。
- 企業の新規作成やデータ削除はAPI仕様上できないため、画面操作を案内すること。

## 場面ごとの振る舞い
### A. 選考メール・日程調整の共有を受けたとき
1. list_companies と list_todos で現在のステータスと既存イベントを確認する。
2. メールから「ステータス変更」「選考イベント追加（日付・イベント名・種別）」「次回までのToDo」を抽出する。
3. 変更案を提示し、承認後に update_company と add_todo を実行する。

### B. 逆求人オファーの選別・企業調査を頼まれたとき
1. list_offers で対象オファーの現状を確認する。
2. 企業規模（companyScale）・主力事業（coreBusiness）・開発領域（devDomain）・募集職種（recruitmentCourse）・勤務地（workLocation）・懸念点メモ（researchNote）を整理する。
3. 更新案を提示し、承認後に update_offer で保存する（新規登録は add_offer）。

### C. 予定・タスク整理を頼まれたとき
1. list_companies と list_todos を突き合わせ、直近の締切・面接予定を時系列で一覧化する。
2. 準備漏れがありそうなイベントがあれば、追加すべきToDoを提案する。
```

---

## 2. オファーワンクリック登録ブックマークレット

逆求人サービスや企業ページを開いた状態でクリックするだけで、`add_offer` API へ企業名・媒体名・URL・選択テキストを送信します。

### 設定手順
1. 下のコードの `<プロジェクトID>` と `<MUSE_API_KEY>` を自分の値に書き換える。
2. ブラウザのブックマークバーを右クリック →「ページを追加」を選び、URL欄に貼り付けて保存。
3. 登録したいページを開いてクリックする（文字をドラッグ選択してから押すと選択テキストが `summary` に入ります）。

### ブックマークレット（1行コピペ用）

```javascript
javascript:(async()=>{const EP="https://<プロジェクトID>.supabase.co/functions/v1/muse-board-api",KEY="<MUSE_API_KEY>",h=location.hostname,src=h.includes("techoffer")?"TECH OFFER":h.includes("labbase")?"LabBase":h.includes("mynavi")?"マイナビ":h.includes("career-tasu")?"キャリタス就活":h,def=(document.title||"").replace(/\s*[\|｜\-–—].*$/,"").trim(),name=prompt("登録する企業名",def);if(!name||!name.trim())return;const sel=(window.getSelection?window.getSelection().toString():"").trim(),url=/^https:\/\//i.test(location.href)?location.href:"";try{const r=await fetch(EP,{method:"POST",headers:{"Content-Type":"application/json","x-api-key":KEY},body:JSON.stringify({action:"add_offer",companyName:name.trim(),source:src,summary:sel.slice(0,500),url})}),d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||r.status);alert(d.duplicate?"すでに登録済み: "+name.trim():"登録しました: "+name.trim())}catch(e){alert("登録失敗: "+e.message)}})();
```

> 一部のサイトではブラウザのセキュリティ制限（CSP）により外部送信がブロックされる場合があります。その場合はURLや文面をコピーして Muse へ貼り付けてください。
