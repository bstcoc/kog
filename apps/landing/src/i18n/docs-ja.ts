import type { DocsMessages } from "./docs-types";

export const docsJa: DocsMessages = {
  navLabel: "ドキュメント",
  onThisPage: "このページの内容",
  previous: "前へ",
  next: "次へ",
  copySnippet: "スニペットをコピー",
  groups: {
    start: "はじめに",
    learn: "基本概念",
    reference: "リファレンス",
  },
  titles: {
    "quick-start": "クイックスタート",
    "review-radar": "Review Radar",
    "codebase-xray": "Codebase X-Ray",
    "risk-signals": "Risk Signals",
    "mcp-server": "MCP サーバー",
    configuration: "設定",
  },
  leads: {
    "quick-start": "1 コマンドで KOG をインストールし、任意のローカル git リポジトリを数秒で診断します。",
    "review-radar": "アクティブな Diff Scope 内の変更ファイルを Risk Score 順に並べ、最もリスクの高い変更から確認します。",
    "codebase-xray": "3D Code City とランク付けされた Hotspots 一覧でリポジトリ全体の健全性を把握します。",
    "risk-signals": "言語非依存の 5 つの決定論的シグナルを合算し、検証可能な理由付きの 0–100 Risk Score を算出します。",
    "mcp-server": "MCP stdio 経由で AI コーディングエージェントに Risk Score、Hotspot、ライブ Review Notes を提供します。",
    configuration: "任意の .kog.toml で churn 期間、除外パス、Sensitive Zones をカスタマイズします。",
  },
  columns: {
    command: "コマンド",
    behavior: "動作",
    defaults: "既定値",
    visual: "視覚要素",
    meaning: "指標",
    signal: "Risk Signal",
    maxPoints: "最大点",
    thresholds: "加点しきい値",
    tier: "Risk Tier",
    range: "Risk Score",
    tool: "ツール",
    parameters: "パラメータ",
    purpose: "用途",
    key: "キー",
    type: "型",
    defaultVal: "既定値",
    description: "説明",
  },
  cliDescriptions: [
    "カレントディレクトリをスキャンし、127.0.0.1 の空きポートで起動してブラウザを開きます。",
    "ブラウザを開かずにリポジトリをスキャンし、ローカルのループバック URL を表示します。",
    "組み込み Web UI を 127.0.0.1 上の指定ポートにバインドします。",
    "AI コーディングエージェント向けに stdio 上で JSON-RPC MCP サーバーを起動します。",
    "お使いのプラットフォーム向けの最新 GitHub Release を取得し、SHA-256 を検証してバイナリをその場で更新します。",
  ],
  shortcutDescriptions: [
    "Review Radar で次のランク順ファイルへ移動します。",
    "Review Radar で前のランク順ファイルへ移動します。",
    "選択中ファイルの Review State（確認済み / 未確認）を切り替えます。",
  ],
  xrayDescriptions: [
    "ディレクトリ単位のまとまり（最大 2 階層、例: crates/kog-core）を街区として表示。",
    "空行を除いたコード行数（LOC）によるファイルサイズ。",
    "設定された churn 期間（既定 90 日）にファイルを変更したコミット数。",
    "Risk Tier のカラー（low / medium / high）と、現在 diff に含まれる屋根のハイライト。",
  ],
  mcpToolDescriptions: [
    "アクティブな Diff Scope の変更ファイルを Risk Score、Risk Tier、理由、シグナル、Review State 付きで返します。",
    "リポジトリ上位の Hotspot を Risk Score 順で返します（ディレクトリや Risk Signal で絞り込み可能）。",
    "単一ファイルの Risk Signal 詳細、Risk Score、Risk Tier、Review State、Review Notes、unified diff を返します。",
    "Review Radar で残した人間の Review Notes を一覧取得・削除・クリアします（起動中の UI とライブ連携）。",
  ],
  configDescriptions: [
    "Git Churn の計算に使う git 履歴の遡及日数。",
    "スキャン時に除外するリポジトリ相対パスプレフィックス。",
    "Sensitive Zone として追加で判定する小文字パス部分文字列。",
    "true の場合、16 個の既定 Sensitive Zone パターンを追記ではなく置換します。",
  ],
  pages: {
    "quick-start": [
      {
        id: "install",
        heading: "インストール",
        body: "macOS（Apple Silicon / Intel）および Linux（x86_64 / arm64）向けのビルド済み単一バイナリを、リリースの checksums.txt で検証して導入します。既定のインストール先は ~/.local/bin（KOG_INSTALL_DIR で変更可能）で、kog update で自己更新できます。",
        note: "スキャンは 100% ローカルで動作し、コードやリポジトリのメタデータの送信、LLM 呼び出し、対象リポジトリへの書き込みを一切行いません。唯一の外部通信は GitHub Releases への任意の更新チェックです（KOG_NO_UPDATE_CHECK=1 で無効化）。",
      },
      {
        id: "build-from-source",
        heading: "ソースからビルド",
        body: "ローカルでビルドする場合は、Web UI を内蔵した単一の Rust バイナリとしてコンパイルできます。必要なのは Bun と stable 版 Rust のみです。",
      },
      {
        id: "cli",
        heading: "CLI コマンドとオプション",
        body: "任意の git リポジトリで kog を実行するとローカル UI が開きます。ヘッドレス起動や固定ポート指定にも対応しています。",
      },
    ],
    "review-radar": [
      {
        id: "diff-scope",
        heading: "Diff Scope とリスク順位",
        body: "作業ツリーに未コミット変更がある場合は working Diff Scope、クリーンな場合は branch Diff Scope（現在ブランチ vs 既定ブランチ）を自動選択します。UI からいつでも切り替え可能です。",
        note: "すべての変更ファイルに Risk Score、Risk Tier、スコア根拠となる検証可能な理由が表示されます。",
      },
      {
        id: "shortcuts",
        heading: "キーボード操作",
        body: "キーボードだけで diff を素早く確認できます。各ファイルの Review State はセッション中メモリに保持されます。",
      },
      {
        id: "review-notes",
        heading: "Review Notes",
        body: "diff 確認中にファイル単位または行単位の Review Notes を残せます。メモはローカルメモリに保持され、接続中の MCP エージェントへライブ連携されます。",
      },
    ],
    "codebase-xray": [
      {
        id: "code-city",
        heading: "3D Code City",
        body: "Codebase X-Ray は追跡対象ファイルを Three.js InstancedMesh の 3D 都市として描画し、Hotspot と変更箇所を一目で把握できます。",
      },
      {
        id: "views",
        heading: "Hotspots と Command Palette",
        body: "正確な数値を見たいときはランク付けされた Hotspots 一覧へ切り替えられます。District での絞り込みや、Cmd+K で Command Palette から直接ジャンプできます。",
      },
    ],
    "risk-signals": [
      {
        id: "signals",
        heading: "5 つの決定論的シグナル",
        body: "KOG は AST パーサーや LLM を使わず、言語非依存の 5 つの Risk Signals を計算し、合算値を上限 100 でスコア化します。",
      },
      {
        id: "tiers",
        heading: "Risk Tiers",
        body: "各 Risk Score はトリアージしやすい 3 段階の Risk Tier に分類されます。",
      },
      {
        id: "sensitive-defaults",
        heading: "既定の Sensitive Zones",
        body: "以下の 16 パターンをパスに含むファイルには Sensitive Zone が加点されます。.kog.toml で追加または置換できます。",
      },
    ],
    "mcp-server": [
      {
        id: "setup",
        heading: "AI コーディングエージェントと接続",
        body: "Claude Code、Cursor、Codex、Antigravity に stdio MCP サーバーとして KOG を登録すると、エージェントが人間と同じ Risk Score と Review Notes を参照できます。",
      },
      {
        id: "tools",
        heading: "ツールリファレンス",
        body: "kog mcp は JSON-RPC stdio 上で 4 つの決定論的ツールを提供します。",
      },
      {
        id: "live-bridge",
        heading: "UI ライブブリッジ",
        body: "同じリポジトリでローカル kog UI が起動している場合、ユーザー専用の一時セッションファイル（0700 権限）にループバックポートを登録します。kog mcp は 127.0.0.1 経由で Review Notes と Review State を自動連携し、リポジトリには一切書き込みません。",
      },
    ],
    configuration: [
      {
        id: "file",
        heading: "任意の .kog.toml",
        body: "リポジトリルートに .kog.toml を置くと、churn 期間の調整、生成ディレクトリの除外、Sensitive Zones のカスタマイズができます。すべてのキーは任意です。",
      },
      {
        id: "schema",
        heading: "スキーマと既定値",
        body: "すべてのパスパターンは照合前に小文字およびスラッシュ区切りへ正規化されます。",
      },
    ],
  },
};
