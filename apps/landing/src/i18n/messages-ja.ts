import type { LandingMessages } from "./messages-en";

export const ja: LandingMessages = {
  title: "KOG — マージの前にリスクを見抜く",
  header: {
    home: "KOG ホーム",
    sections: "セクション",
    agents: "エージェント",
    docs: "Docs",
    language: "言語",
  },
  hero: {
    title: "マージの前に、リスクを見抜く。",
    lead: "KOG はすべての変更をリスク順に並べ、リポジトリを都市として描きます。ローカル、決定論的、単一バイナリ。",
    install: "KOG をインストール",
  },
  xray: {
    title: "リポジトリ全体を、ひとつの都市に。",
    lead: "District はフォルダ、高さは churn、色はリスク。数値が欲しいときは、ランク付けされた Hotspot 一覧に切り替えられます。",
    cityLabel:
      "3D Code City：District はフォルダ、高さは 90 日間の churn、色はリスク、青い屋根は現在の diff に含まれるファイル",
    hotspotMeta: "90 日間で 24 コミット · 812 LOC · 対応するテストなし",
    legendRisk: "リスク",
    legendInDiff: "現在の diff に含まれる",
    legendHeight: "高さ = 90 日間の churn",
    signals: [
      { name: "Git Churn", detail: "直近 90 日間にこのファイルを変更したコミット数。" },
      { name: "Size & Indentation", detail: "空行を除いた LOC と、言語に依存しないインデントの深さ。" },
      { name: "Diff Magnitude", detail: "追加・削除された行数と、変更の書き換え率。" },
      { name: "Test Pairing", detail: "対応するテストが存在するか、diff がそれを更新したか。" },
      { name: "Sensitive Zones", detail: "認証、マイグレーション、スキーマ、決済、CI ワークフロー、マニフェスト。" },
    ],
  },
  radar: {
    title: "最もリスクの高いファイルから確認する。",
    lead: "変更されたすべてのファイルに Risk Score と、その正確な理由が付きます。",
    reasons: [
      "Sensitive Zone · テスト未更新",
      "マイグレーション · 課金スキーマ",
      "書き換え率 0.62 · Hotspot",
      "90 日間で 31 コミット",
      "CI パイプラインの変更",
      "深いネスト · 6 階層",
      "対応するテストを更新済み",
      "ドキュメントのみ",
    ],
  },
  agents: {
    eyebrow: "MCP サーバー内蔵",
    title: "エージェントも同じ地図を読む。",
    lead: "は、UI で残した Risk Score と Review Notes をエージェントに渡します。",
    agentName: "あなたのエージェント",
    prompt: "編集する前に、何がリスクなのかを確認して、私の Review Notes を読んで。",
    toolPurposes: [
      "Risk Score 順に並んだ変更",
      "1 ファイルの Risk Signal、ノート、diff",
      "あなたが残した Review Notes",
      "リポジトリの Hotspot",
    ],
  },
  install: {
    eyebrow: "インストール",
    title: "ローカル。決定論的。単一バイナリ。",
    lead: "アカウントもクラウドも LLM も不要。macOS・Linux 向けのビルド済みバイナリを SHA-256 で検証して導入できます。",
    copySteps: "インストールコマンドをコピー",
    copyRun: "実行コマンドをコピー",
    runHint: "任意の git リポジトリで実行できます。",
    copied: "コピーしました",
  },
  footer: {
    license: "MIT または Apache 2.0",
    docs: "Docs",
    legal: "法的表記",
    privacy: "プライバシー",
    security: "セキュリティ",
    top: "トップへ",
    product: "プロダクト",
    resources: "リソース",
    legalGroup: "法的情報",
  },
  pageTitles: {
    docs: "KOG ドキュメント",
    legal: "法的表記 — KOG",
    privacy: "プライバシー — KOG",
    security: "セキュリティ — KOG",
  },
  legalPages: {
    backHome: "ホームに戻る",
    legal: {
      eyebrow: "法的表記",
      title: "法的情報",
      lead: "KOG の公開者、オープンソースライセンス、ホスティング情報。",
      sections: [
        {
          heading: "公開者",
          body: "KOG は Bastien Cochet が公開・メンテナンスするオープンソースプロジェクトです。ソースコードと Issue トラッカーは GitHub（https://github.com/bstcoc/kog）で公開されています。",
        },
        {
          heading: "オープンソースライセンス",
          body: "KOG は MIT License と Apache License 2.0 のデュアルライセンスで提供されます。利用・改変・再配布時はどちらかを選択できます。",
        },
        {
          heading: "ホスティング",
          body: "この静的ランディングページおよびドキュメントサイトは Vercel Inc.（440 N Barranca Ave #4133, Covina, CA 91723, USA）によりホストされています。",
        },
      ],
    },
    privacy: {
      eyebrow: "プライバシー",
      title: "プライバシーポリシー",
      lead: "コードとリポジトリのメタデータは常にあなたのマシン内にとどまります。テレメトリもトラッカーもありません。",
      sections: [
        {
          heading: "KOG CLI とローカル Web UI",
          body: "スキャンと解析はローカルのファイルシステムと .git 履歴に対して 100% ローカルで実行され、ソースコードやリポジトリのメタデータがマシン外に送られることはありません。テレメトリ・分析、LLM 呼び出し、スキャン対象リポジトリへの書き込みも一切行いません。唯一の外部通信は、新しい kog バージョンを検出するための GitHub Releases（github.com/bstcoc/kog）への任意の HTTPS チェックです。コードに関する情報は一切送信せず、KOG_NO_UPDATE_CHECK=1 で無効化できます。",
        },
        {
          heading: "Web サイトとドキュメント",
          body: "このサイトは表示言語を記憶するために localStorage[\"kog.locale\"] のみを保存します。広告 Cookie、サードパーティの解析トラッカー、ユーザーアカウントは一切使用しません。",
        },
      ],
    },
    security: {
      eyebrow: "セキュリティ",
      title: "セキュリティと脆弱性報告",
      lead: "プライベートリポジトリを安全にローカルスキャンするための多層防御。",
      sections: [
        {
          heading: "ループバック専用 HTTP サーバー",
          body: "kog は 127.0.0.1 のみにバインドし、ローカル UI や /api/* エンドポイントを外部ネットワークに公開しません。すべての HTTP リクエストで Host / Origin ヘッダーを検証して DNS リバインディングや CSRF を防ぎ、ボディサイズ上限を 1 MiB に制限します。",
        },
        {
          heading: "ファイルシステムと git の分離",
          body: "KOG はリポジトリルートを正規化し、シンボリックリンクやルート外へのパストラバーサルを拒否します。git 呼び出しでは --literal-pathspecs と厳格な引数分離を使用します。MCP ブリッジ用セッションファイルはユーザー専用 0700 ディレクトリに保存されます。",
        },
        {
          heading: "脆弱性の報告",
          body: "セキュリティ上の問題について公開 Issue を作成しないでください。GitHub のプライベート脆弱性報告（https://github.com/bstcoc/kog の Security -> Report a vulnerability）から再現手順と影響を添えてご報告ください。72 時間以内に受領連絡を行います。",
        },
      ],
    },
  },
  llms: {
    tooltip: "llms.txt — AI エージェント向けコンテキスト",
    triggerLabel: "AI エージェント向け llms.txt を表示",
    title: "llms.txt",
    subtitle: "AI エージェント向けに簡潔かつ検証可能にまとめた KOG リファレンス。",
    copy: "llms.txt をコピー",
    openRaw: "生ファイルを開く",
    close: "閉じる",
    loading: "llms.txt を読み込み中…",
    error: "llms.txt を読み込めませんでした。",
  },
};
