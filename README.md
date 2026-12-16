# 就活ボード

企業研究、選考状況、予定、ToDo、エントリーシート、オファーをまとめて管理する汎用テンプレートです。

## 開発

```sh
npm install
npm run dev
```

## ビルド

```sh
npm run build
```

## Supabase 接続（任意）

Supabase を使う場合は、プロジェクトの URL と anon key を環境変数で設定します。

```sh
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

接続情報を含む `.env` ファイルは公開リポジトリへ登録しないでください。環境変数を設定しない場合、アプリはローカルストレージを使用します。

## 初期データ

企業一覧には架空のサンプル企業を、ES・オファー・ToDo には汎用的なサンプルを用意しています。サンプル内容はアプリ上で編集・削除できます。
