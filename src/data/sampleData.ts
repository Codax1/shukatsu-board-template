export const sampleCompanyHeaders = ['カテゴリ','企業名','企業規模','東北拠点','親会社','主力事業','開発領域','募集職種','勤務地','採用URL'];

export const sampleCompanyRows = [
  ['独立系SIer','株式会社サンプルテック','大手・上場','仙台支社あり','架空グループ','クラウド基盤・AI開発','クラウド・インフラ / データ・AI','ソフトウェアエンジニア','仙台・東京','https://example.com/sample-tech'],
  ['独立系SIer','株式会社デモシステムズ','中堅・上場','東北拠点あり（盛岡・仙台）','架空ホールディングス','業務システム・DX支援','アプリ・Web','システムエンジニア','盛岡・仙台・東京','https://example.com/demo-systems'],
  ['自社開発・Web/SaaS','株式会社テストソリューションズ','メガベンチャー','首都圏のみ（フルリモート可）','独立系','SaaS・データ分析基盤','データ・AI','データエンジニア','東京・フルリモート','https://example.com/test-solutions'],
];

export const sampleExtras = [
  { rank:'A', status:'一次面接予定', events:[{id:'sample-event-interview',date:'2027-01-15',name:'一次面接',result:'オンライン面接。事前に接続を確認する。',type:'面接'}] },
  { rank:'B', status:'ES提出済', events:[{id:'sample-event-chat',date:'2027-01-12',name:'カジュアル面談',result:'事業内容と配属について質問する。',type:'個別説明会'}] },
  { rank:'B', status:'説明会予約済', events:[{id:'sample-event-briefing',date:'2027-01-10',name:'オンライン会社説明会',result:'説明会後に要点をメモする。',type:'個別説明会'}] },
];

export const sampleTodos: {id:string;title:string;company:string;priority:'急ぎ（期限あり）'|'いつでも可（早め）'|'いつでも可'|'通常';dueDate:string;memo:string;done:boolean}[] = [
  {id:'sample-todo-interview',title:'サンプルテック 一次面接の逆質問準備',company:'株式会社サンプルテック',priority:'急ぎ（期限あり）' as const,dueDate:'2027-01-14',memo:'事業やチームについて質問を3つ用意する。',done:false},
  {id:'sample-todo-test',title:'デモシステムズ 適性検査受検',company:'株式会社デモシステムズ',priority:'急ぎ（期限あり）' as const,dueDate:'2027-01-13',memo:'案内メールの手順を確認する。',done:false},
  {id:'sample-todo-writing',title:'ガクチカ・研究概要のブラッシュアップ',company:'指定なし',priority:'いつでも可' as const,dueDate:'',memo:'具体例と成果を整理する。',done:false},
];

export const sampleEs = [
  {id:'sample-es-gakuchika',companyName:'共通（自己PR・ガクチカ等）',question:'学生時代に力を入れたこと（サンプル）',stage:'初稿',date:'2026-12-20',content:'【記入ガイド】取り組んだ課題、目標、工夫した行動、結果を具体的な数字や事実とともに記入してください。最後に学びを今後どう活かすかをまとめます。',note:'自分の経験に置き換えて記入してください。'},
  {id:'sample-es-pr',companyName:'共通（自己PR・ガクチカ等）',question:'自己PR（サンプル）',stage:'初稿',date:'2026-12-20',content:'【記入ガイド】強みを一つ選び、それが表れた場面、取った行動、周囲への影響を記入してください。応募先でどのように活かすかも添えます。',note:'架空の記入テンプレートです。'},
];

export const sampleOffers = [
  {id:'sample-offer-cloud',companyName:'株式会社サンプルクラウド',source:'架空オファー媒体',offerType:'カジュアル面談',position:'クラウドエンジニア',deadline:'2027-02-15',summary:'架空のクラウド基盤チームからの面談案内です。まずは業務内容を聞く想定です。',url:'https://example.com/sample-cloud-offer',status:'未対応' as const,receivedAt:'2026-12-20T09:00:00.000Z'},
  {id:'sample-offer-mock',companyName:'株式会社モックデータ',source:'架空オファー媒体',offerType:'特別選考',position:'データエンジニア',deadline:'2027-02-20',summary:'架空のデータ分析基盤チームからの選考案内です。',url:'https://example.com/mock-data-offer',status:'未対応' as const,receivedAt:'2026-12-21T09:00:00.000Z'},
];
