import type { LandingMessages } from "./messages-en";

export const ja: LandingMessages = {
  title: "KOG — マージの前にリスクを見抜く",
  header: {
    home: "KOG ホーム",
    sections: "セクション",
    agents: "エージェント",
    language: "言語",
  },
  hero: {
    title: "マージの前に、リスクを見抜く。",
    lead: "KOG はすべての変更をリスク順に並べ、リポジトリを都市として描きます。ローカル、決定論的、単一バイナリ。",
    install: "KOG をインストール",
  },
  xray: {
    title: "リポジトリ全体を、ひとつの都市に。",
    lead: "District はフォルダ、高さは churn、色はリスク。数値が欲しいときは、並べ替え可能なテーブルや Hotspot 一覧に切り替えられます。",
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
    lead: "アカウントもクラウドも LLM も不要。Bun と Rust でソースからビルドします。",
    copySteps: "インストール手順をコピー",
    copyRun: "実行コマンドをコピー",
    runHint: "任意の git リポジトリで実行できます。",
    copied: "コピーしました",
  },
  footer: {
    license: "MIT または Apache 2.0",
    top: "トップへ",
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
