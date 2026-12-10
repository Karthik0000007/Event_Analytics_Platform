/**
 * Every visible string in the dashboard, in English and Japanese.
 * `{name}` placeholders are filled in by t(key, { name: value }).
 * The `ja` object is typed against `en`, so a missing key fails `tsc`;
 * messages.test.ts also checks that no value is empty.
 */
export const en = {
  'app.title': 'Event Analytics Platform',
  'nav.dashboard': 'Dashboard',
  'nav.events': 'Events',
  'nav.analytics': 'Analytics',
  'nav.dlq': 'Dead Letters',

  'header.refresh': 'Refresh health',
  'header.apiHealthy': 'API healthy',
  'header.apiUnreachable': 'API unreachable',
  'header.checking': 'Checking…',
  'header.healthy': 'Healthy',
  'header.unhealthy': 'Unhealthy',
  'header.language': 'Language',

  'common.loading': 'Loading…',
  'common.prev': 'Prev',
  'common.next': 'Next',
  'common.page': 'Page {page} of {pages}',
  'common.back': 'Back',

  'stat.total': 'Total Events',
  'stat.today': 'Today',
  'stat.types': 'Event Types',
  'stat.distinctTypes': 'Distinct Types',
  'stat.topType': 'Top Type',

  'chart.events': 'Events',
  'chart.other': 'Other',

  'dashboard.loading': 'Loading dashboard…',
  'dashboard.timeline': 'Events, Last 24 Hours',
  'dashboard.distribution': 'Event Type Distribution',
  'dashboard.recent': 'Recent Events',
  'dashboard.noTimeline': 'No timeline data yet.',
  'dashboard.noTypes': 'No type data yet.',

  'analytics.loading': 'Loading analytics…',
  'analytics.volume': 'Event Volume',
  'analytics.distribution': 'Type Distribution',
  'analytics.byType': 'Events by Type',
  'analytics.noRange': 'No data for the selected range.',
  'analytics.noTypes': 'No type data.',
  'analytics.hours': '{n}h',
  'analytics.days': '{n}d',

  'table.noEvents': 'No events found.',
  'table.eventId': 'Event ID',
  'table.type': 'Type',
  'table.payload': 'Payload',
  'table.received': 'Received',

  'filters.type': 'Type',
  'filters.allTypes': 'All types',
  'filters.from': 'From',
  'filters.to': 'To',
  'filters.clear': 'Clear',
  'filters.search': 'Search',

  'events.sendTest': 'Send test event',
  'events.sendBad': 'Send bad event',
  'events.accepted': 'Event {id} accepted (202). It will appear in the list below.',
  'events.badAccepted': 'Bad event {id} accepted (202). Postgres will reject it, so watch the Dead Letters page.',
  'events.sendFailed': 'Send failed: {message}',
  'events.showing': 'Showing {shown} of {total} events',

  'detail.loading': 'Loading event…',
  'detail.notFound': 'Event not found.',
  'detail.title': 'Event Detail',
  'detail.metadata': 'Metadata',
  'detail.payload': 'Payload',

  'dlq.title': 'Dead Letter Queue',
  'dlq.refreshNow': 'Refresh now',
  'dlq.refresh': 'Refresh',
  'dlq.intro':
    'Messages the consumer could not store. Permanent errors (bad JSON, values Postgres rejects) come here at once. Transient errors come here only after the retry budget is used up while the database is healthy. Refreshes every {seconds} seconds.',
  'dlq.empty': 'No dead letters yet. Use "Send bad event" on the Events page to create one.',
  'dlq.showing': 'Showing {shown} of {total} dead letters',
  'dlq.failedAt': 'Failed at',
  'dlq.eventKey': 'Event key',
  'dlq.errorKind': 'Error kind',
  'dlq.message': 'Message',
  'dlq.retries': 'Retries',
  'dlq.rowHint': 'Click to see the original message',
  'dlq.none': '(none)',
  'dlq.emptyValue': '(empty)',
  'dlq.origin': 'events.dlq partition {partition}, offset {offset}. Original message:',
  'dlq.permanent': 'permanent',
  'dlq.transient': 'transient',
  'dlq.unknown': 'unknown',

  'error.body_not_utf8': 'The request body must be UTF-8.',
  'error.event_type_too_long': 'event_type must be at most 64 characters.',
  'error.event_type_required': 'event_type is required.',
  'error.queue_unavailable': 'The event could not be queued (Kafka unavailable). Please retry.',
  'error.internal_error': 'Server error. Please retry.',
};

export type MessageKey = keyof typeof en;

export const ja: Record<MessageKey, string> = {
  'app.title': 'イベント分析プラットフォーム',
  'nav.dashboard': 'ダッシュボード',
  'nav.events': 'イベント',
  'nav.analytics': '分析',
  'nav.dlq': 'デッドレター',

  'header.refresh': 'ヘルスチェックを更新',
  'header.apiHealthy': 'API は正常です',
  'header.apiUnreachable': 'API に接続できません',
  'header.checking': '確認中…',
  'header.healthy': '正常',
  'header.unhealthy': '異常',
  'header.language': '言語',

  'common.loading': '読み込み中…',
  'common.prev': '前へ',
  'common.next': '次へ',
  'common.page': '{page} / {pages} ページ',
  'common.back': '戻る',

  'stat.total': 'イベント総数',
  'stat.today': '本日',
  'stat.types': 'イベント種別',
  'stat.distinctTypes': '種別の数',
  'stat.topType': '最多の種別',

  'chart.events': 'イベント数',
  'chart.other': 'その他',

  'dashboard.loading': 'ダッシュボードを読み込み中…',
  'dashboard.timeline': '直近24時間のイベント数',
  'dashboard.distribution': 'イベント種別の割合',
  'dashboard.recent': '最近のイベント',
  'dashboard.noTimeline': 'まだ時系列データがありません。',
  'dashboard.noTypes': 'まだ種別データがありません。',

  'analytics.loading': '分析データを読み込み中…',
  'analytics.volume': 'イベント量',
  'analytics.distribution': '種別の割合',
  'analytics.byType': '種別ごとのイベント数',
  'analytics.noRange': '選択した期間のデータはありません。',
  'analytics.noTypes': '種別データがありません。',
  'analytics.hours': '{n}時間',
  'analytics.days': '{n}日',

  'table.noEvents': 'イベントが見つかりません。',
  'table.eventId': 'イベント ID',
  'table.type': '種別',
  'table.payload': 'ペイロード',
  'table.received': '受信日時',

  'filters.type': '種別',
  'filters.allTypes': 'すべての種別',
  'filters.from': '開始',
  'filters.to': '終了',
  'filters.clear': 'クリア',
  'filters.search': '検索',

  'events.sendTest': 'テストイベントを送信',
  'events.sendBad': '不正なイベントを送信',
  'events.accepted': 'イベント {id} を受け付けました（202）。下の一覧に表示されます。',
  'events.badAccepted':
    '不正なイベント {id} を受け付けました（202）。Postgres が拒否するので、デッドレターのページを確認してください。',
  'events.sendFailed': '送信に失敗しました: {message}',
  'events.showing': '全 {total} 件中 {shown} 件を表示',

  'detail.loading': 'イベントを読み込み中…',
  'detail.notFound': 'イベントが見つかりません。',
  'detail.title': 'イベントの詳細',
  'detail.metadata': 'メタデータ',
  'detail.payload': 'ペイロード',

  'dlq.title': 'デッドレターキュー',
  'dlq.refreshNow': '今すぐ更新',
  'dlq.refresh': '更新',
  'dlq.intro':
    'コンシューマーが保存できなかったメッセージです。恒久的なエラー（不正な JSON、Postgres が拒否する値）はすぐにここへ来ます。一時的なエラーは、データベースが正常なのにリトライ回数を使い切った場合だけここへ来ます。{seconds} 秒ごとに更新します。',
  'dlq.empty': 'デッドレターはまだありません。「イベント」ページの「不正なイベントを送信」で作成できます。',
  'dlq.showing': '全 {total} 件中 {shown} 件を表示',
  'dlq.failedAt': '失敗日時',
  'dlq.eventKey': 'イベントキー',
  'dlq.errorKind': 'エラーの種類',
  'dlq.message': 'メッセージ',
  'dlq.retries': 'リトライ',
  'dlq.rowHint': 'クリックすると元のメッセージを表示します',
  'dlq.none': '（なし）',
  'dlq.emptyValue': '（空）',
  'dlq.origin': 'events.dlq パーティション {partition}、オフセット {offset}。元のメッセージ:',
  'dlq.permanent': '恒久的',
  'dlq.transient': '一時的',
  'dlq.unknown': '不明',

  'error.body_not_utf8': 'リクエストボディは UTF-8 で送信してください。',
  'error.event_type_too_long': 'event_type は 64 文字以内にしてください。',
  'error.event_type_required': 'event_type は必須です。',
  'error.queue_unavailable': 'イベントをキューに入れられませんでした（Kafka に接続できません）。再試行してください。',
  'error.internal_error': 'サーバーエラーです。再試行してください。',
};

export type Lang = 'en' | 'ja';

export const messages: Record<Lang, Record<MessageKey, string>> = { en, ja };
