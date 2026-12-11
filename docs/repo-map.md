# proto 协议 Repo Map

> 本文档由 `node generate-repo-map.mjs` 自动生成，请勿手工修改。协议规范见 [AGENTS.md](../AGENTS.md)。
> Go 生成入口：`sh gen.sh`（输出至 `game/pb/`）；后台协议生成入口：`slotadmin/tools/protocol/generate-slotproto.ps1`；前端部署枚举生成：`node generate-deployment-web.mjs`。

## 1. 服务类型与游戏 ID 登记表（`pb.ServerType`）

| 枚举名 | 编号 | 说明 | 位置 |
| --- | ---: | --- | --- |
| `ST_Unspecified` | `0` | Invalid service. | `internal.proto:10` |
| `ST_Gate` | `10000` | Gate service. | `internal.proto:11` |
| `ST_Login` | `10001` | Login service. | `internal.proto:12` |
| `ST_Dispatch` | `10002` | Dispatch service. | `internal.proto:13` |
| `ST_Lobby` | `10003` | Lobby service. | `internal.proto:14` |
| `ST_GM` | `10004` | GM service. | `internal.proto:15` |
| `ST_DB` | `10005` | Stateless gamedb MySQL business service. | `internal.proto:16` |
| `ST_Log` | `10006` | Stateless logdb MySQL log service. | `internal.proto:17` |
| `ST_Task` | `10007` | Stateless task service. | `internal.proto:18` |
| `ST_SuperAce` | `10101` | superace service; client maincmd and registry Type are 10101. | `internal.proto:21` |
| `ST_Pinata` | `10102` | 花市玩法主命令及服务注册类型。 | `internal.proto:22` |
| `ST_Tmp` | `10999` | Example service; retain its existing registration ID. | `internal.proto:23` |

## 2. 协议文件总览

| 文件 | Package | Go 输出路径 | Enum 数 | Message 数 | 关键 MsgId / 说明 |
| --- | --- | --- | ---: | ---: | --- |
| `api_wallet.proto` | `msg` | `game/pb/apicontract/` | 2 | 9 | WalletRPCOperation, WalletRPCStatus |
| `client.proto` | `slotgame.client` | `game/pb/` | 3 | 5 | SrvGroup, SubMSGKIND, LoginCode |
| `deployment_agent.proto` | `slotgame.deployment` | `game/pb/` | 2 | 7 | DeploymentAction, DeploymentState |
| `errorcode.proto` | `pb` | `game/pb/` | 1 | 0 | Code |
| `gamedb.proto` | `slotgame.gamedb` | `game/pb/` | 2 | 4 | GameDBOperation, UserType |
| `internal.proto` | `pb` | `game/pb/` | 2 | 4 | ServerType, ServiceControlStatus |
| `logdb.proto` | `pb` | `game/pb/` | 1 | 9 | LogDBMessageID |
| `performance_monitor.proto` | `slotgame.performance` | `game/pb/` | 3 | 13 | MonitorSampleKind, MonitorComponent, MonitorCollectionStatus |
| `pinata.proto` | `pinata` | `game/pb/pinata/` | 3 | 21 | MsgId(7) |
| `player_population.proto` | `slotgame.population` | `game/pb/` | 1 | 1 | PopulationStatType |
| `release_index.proto` | `slotgame.release` | `game/pb/` | 1 | 4 | CIBuildState |
| `robot_test.proto` | `slotgame.robot_test` | `game/pb/` | 2 | 4 | RobotTestCommand, RobotTestStatus |
| `service_catalog.proto` | `slotgame.catalog` | `game/pb/` | 1 | 4 | CatalogUpdateMode |
| `service_control.proto` | `slotgame.control` | `game/pb/control/` | 1 | 4 | ServiceAction |
| `superAce.proto` | `superAce` | `game/pb/superAce/` | 5 | 29 | GameEvent, EnumCard, EnumReward |
| `test_board.proto` | `slotgame.test_board` | `game/pb/` | 1 | 3 | BoardAction |

## 3. 各协议文件符号索引

### `api_wallet.proto`

- package: `msg` | go_package: `server/pb/apicontract;apicontract`

- Enum `WalletRPCOperation` (`api_wallet.proto:63`): WalletRPCOperationUnspecified=0, WalletRPCGetCash=1, WalletRPCTransfer=2, WalletRPCAdjustment=3
- Enum `WalletRPCStatus` (`api_wallet.proto:69`): WalletRPCOK=0, WalletRPCInvalidArgument=1, WalletRPCUnauthenticated=2, WalletRPCUnavailable=3, WalletRPCConflict=4, WalletRPCBusy=5, WalletRPCFailedPrecondition=6, WalletRPCDeadlineExceeded=7 ... (共 9 项)

**Messages**:

- `GetCashReq` (`api_wallet.proto:5`) — Shared wallet message fields remain compatible; the internal transport is NATS RPC.
- `GetCashResp` (`api_wallet.proto:9`)
- `TransferInOutReq` (`api_wallet.proto:16`)
- `TransferInOutResp` (`api_wallet.proto:39`)
- `AdjustmentReq` (`api_wallet.proto:48`)
- `AdjustmentResp` (`api_wallet.proto:54`)
- `WalletRPCRequest` (`api_wallet.proto:80`)
- `WalletRPCResponse` (`api_wallet.proto:91`)
- `WalletEndpoint` (`api_wallet.proto:104`)

### `client.proto`

- package: `slotgame.client` | go_package: `server/pb;pb` | imports: `internal.proto`, `errorcode.proto`

- Enum `SrvGroup` (`client.proto:11`): ServerGroupVoid=0, ServerGroupGate=10000, ServerGroupLobby=10001
- Enum `SubMSGKIND` (`client.proto:17`): SubMSGKIND_Unspecified=0, GateMSGLoginElsewhere=1001, GateMSGServiceStopped=1002, LobbyMSGLogin=2001
- Enum `LoginCode` (`client.proto:25`): LoginCode_Unspecified=0, ErrorCodeTypeLoginSuccess=200

**Messages**:

- `FrameMsg` (`client.proto:30`) — WebSocket 二进制消息的外层帧。
- `LoginRequest` (`client.proto:38`) — 登录请求帧：FrameMsg{mainCmd:10001, subCmd:2001, buff:序列化 LoginRequest}。
- `LoginResponse` (`client.proto:46`) — 登录响应帧使用相同 mainCmd/subCmd，buff 为序列化 LoginResponse。
- `CommResp` (`client.proto:58`) — Generic error payload, matching the old gate's common response layout.
- `ServiceStoppedNotify` (`client.proto:64`) — 主动推送：mainCmd=ServerGroupGate，subCmd=GateMSGServiceStopped。

### `deployment_agent.proto`

- package: `slotgame.deployment` | go_package: `server/pb;pb` | imports: `service_catalog.proto`

- Enum `DeploymentAction` (`deployment_agent.proto:6`): DEPLOYMENT_ACTION_UNSPECIFIED=0, DEPLOYMENT_ACTION_INVENTORY=1, DEPLOYMENT_ACTION_PULL=2, DEPLOYMENT_ACTION_PLAN=3, DEPLOYMENT_ACTION_REPLACE=4, DEPLOYMENT_ACTION_DELETE_RELEASE=5, DEPLOYMENT_ACTION_CREATE=6, DEPLOYMENT_ACTION_PREVIEW_CLEANUP=7 ... (共 12 项)
- Enum `DeploymentState` (`deployment_agent.proto:20`): DEPLOYMENT_STATE_UNSPECIFIED=0, DEPLOYMENT_STATE_QUEUED=1, DEPLOYMENT_STATE_RUNNING=2, DEPLOYMENT_STATE_SUCCEEDED=3, DEPLOYMENT_STATE_FAILED=4, DEPLOYMENT_STATE_REVIEW_REQUIRED=5

**Messages**:

- `DeploymentContainer` (`deployment_agent.proto:28`)
- `DeploymentTask` (`deployment_agent.proto:35`)
- `DeploymentLocalImage` (`deployment_agent.proto:52`)
- `DeploymentHistoryContainer` (`deployment_agent.proto:57`)
- `DeploymentResult` (`deployment_agent.proto:65`)
- `DeploymentExchange` (`deployment_agent.proto:75`)
- `DeploymentReply` (`deployment_agent.proto:85`)

### `errorcode.proto`

- package: `pb` | go_package: `server/pb;pb`

**Enum `Code`** (`errorcode.proto:6`) — Common result codes.

| 项 | 值 | 说明 |
| --- | ---: | --- |
| `C_Ok` | `0` | Success. |
| `C_InsufficientBalance` | `1` | 余额不足。 |
| `C_AccountingError` | `2` | 账务处理异常。 |
| `C_Unknown` | `3` | 未知错误。 |
| `C_TooFrequent` | `4` | 请求过于频繁。 |
| `C_BadRequest` | `400` | Invalid request. |
| `C_Unauthorized` | `401` | Unauthorized. |
| `C_Internal` | `500` | Internal error. |
| `C_Maintenance` | `503` | Service maintenance; no new gameplay accepted. |
| `C_NotLogin` | `1001` | Not logged in. |
| `C_AlreadyExists` | `1002` | Resource already exists. |
| `C_LoginElsewhere` | `1003` | Account logged in elsewhere. |
| `C_TokenInvalid` | `1004` | Token is invalid, expired, or no longer active. |

### `gamedb.proto`

- package: `slotgame.gamedb` | go_package: `server/pb;pb`

- Enum `GameDBOperation` (`gamedb.proto:6`): GameDBOperationUnspecified=0, GameDBLoginUpsert=1, GameDBLoginLoad=2, GameDBLoginTouch=3
- Enum `UserType` (`gamedb.proto:13`): UserTypeHuman=0, UserTypeRobot=1

**Messages**:

- `UserData` (`gamedb.proto:17`)
- `GameDBLoginRequest` (`gamedb.proto:41`)
- `GameDBLoginResponse` (`gamedb.proto:48`)
- `GameDBUserMutation` (`gamedb.proto:55`) — 非登录业务：业务服必须先修改Redis，再通过持久化队列异步提交，禁止RPC。

### `internal.proto`

- package: `pb` | go_package: `server/pb;pb` | imports: `errorcode.proto`, `gamedb.proto`

**Enum `ServerType`** (`internal.proto:9`) — Concrete service IDs; client maincmd and registry Type use the same ID.

| 项 | 值 | 说明 |
| --- | ---: | --- |
| `ST_Unspecified` | `0` | Invalid service. |
| `ST_Gate` | `10000` | Gate service. |
| `ST_Login` | `10001` | Login service. |
| `ST_Dispatch` | `10002` | Dispatch service. |
| `ST_Lobby` | `10003` | Lobby service. |
| `ST_GM` | `10004` | GM service. |
| `ST_DB` | `10005` | Stateless gamedb MySQL business service. |
| `ST_Log` | `10006` | Stateless logdb MySQL log service. |
| `ST_Task` | `10007` | Stateless task service. |
| `ST_SuperAce` | `10101` | superace service; client maincmd and registry Type are 10101. |
| `ST_Pinata` | `10102` | 花市玩法主命令及服务注册类型。 |
| `ST_Tmp` | `10999` | Example service; retain its existing registration ID. |

- Enum `ServiceControlStatus` (`internal.proto:26`): SCS_Unspecified=0, SCS_Starting=1, SCS_Running=2, SCS_Draining=3, SCS_Maintenance=4, SCS_Stopping=5, SCS_Stopped=6, SCS_Unhealthy=7

**Messages**:

- `ServerMessage` (`internal.proto:37`) — Service-to-service envelope.
- `UserOnline` (`internal.proto:54`) — Internal duplicate-session event; never sent as the client wire protocol.
- `PlayerServiceLeft` (`internal.proto:62`) — Published by a gameplay instance on dispatch.player.left; not a client message.
- `UserOffline` (`internal.proto:73`) — Durable gate disconnect notification. Replaced connections do not emit this event.

### `logdb.proto`

- package: `pb` | go_package: `server/pb;pb` | imports: `superAce.proto`

- Enum `LogDBMessageID` (`logdb.proto:7`): LogDBMessageUnspecified=0, LogDBExecuteSQL=6001, LogDBQueryGameRecords=6002, LogDBQueryPinataRecordDetail=6004, LogDBQuerySuperAceRecordDetail=6003

**Messages**:

- `LogDBSQLRequest` (`logdb.proto:18`) — 业务服生成完整 MySQL 业务日志语句；logdb 只负责执行。 生产者须安全编码字段值，并让 SQL 在 Kafka 重投时幂等。 logdb 数据库账号只能拥有日志表权限。
- `GetGameRecordsReq` (`logdb.proto:24`) — 保持旧客户端字段编号和 JSON 字段名。
- `GameRecord` (`logdb.proto:32`)
- `GetGameRecordsResp` (`logdb.proto:46`)
- `LogDBGameRecordsRequest` (`logdb.proto:54`)
- `GetSuperAceRecordDetailReq` (`logdb.proto:63`)
- `LogDBSuperAceRecordDetailRequest` (`logdb.proto:66`)
- `GetSuperAceRecordDetailResp` (`logdb.proto:70`)
- `ReqLogDBPinataRecordDetail` (`logdb.proto:80`) — API → logdb。只允许按已认证玩家和花市玩法查询该玩家的整局记录。

### `performance_monitor.proto`

- package: `slotgame.performance` | go_package: `server/pb;pb`

- Enum `MonitorSampleKind` (`performance_monitor.proto:5`): MONITOR_SAMPLE_UNSPECIFIED=0, MONITOR_SAMPLE_HOST=1, MONITOR_SAMPLE_SERVICES=2
- Enum `MonitorComponent` (`performance_monitor.proto:10`): MONITOR_COMPONENT_UNSPECIFIED=0, MONITOR_COMPONENT_REDIS=1, MONITOR_COMPONENT_MYSQL=2, MONITOR_COMPONENT_KAFKA=3
- Enum `MonitorCollectionStatus` (`performance_monitor.proto:16`): MONITOR_COLLECTION_UNSPECIFIED=0, MONITOR_COLLECTION_OK=1, MONITOR_COLLECTION_FAILED=2

**Messages**:

- `MonitorDisk` (`performance_monitor.proto:21`)
- `MonitorHostMetrics` (`performance_monitor.proto:26`)
- `MonitorContainerMetrics` (`performance_monitor.proto:33`)
- `MonitorPartition` (`performance_monitor.proto:46`)
- `MonitorServiceMetrics` (`performance_monitor.proto:58`)
- `MonitorReport` (`performance_monitor.proto:68`)
- `MonitorAck` (`performance_monitor.proto:80`)
- `MonitorQuery` (`performance_monitor.proto:84`)
- `MonitorHost` (`performance_monitor.proto:92`)
- `MonitorRecord` (`performance_monitor.proto:97`)
- `MonitorPage` (`performance_monitor.proto:102`)
- `MonitorCleanupRequest` (`performance_monitor.proto:109`)
- `MonitorCleanupResponse` (`performance_monitor.proto:112`)

### `pinata.proto`

- package: `pinata` | go_package: `server/pb/pinata;pinatapb` | imports: `errorcode.proto`

**Enum `MsgId`** (`pinata.proto:10`) — FrameMsg.mainCmd 取 pb.ServerType.ST_Pinata，subCmd 取本枚举。

| 项 | 值 | 说明 |
| --- | ---: | --- |
| `PinataMsgId_Unspecified` | `0` | 无效消息编号。 |
| `ReqSceneId` | `1001` | 请求场景快照。 |
| `RspSceneId` | `1` | 返回场景快照。 |
| `ReqBetId` | `2` | 请求旋转。 |
| `RspBetId` | `3` | 返回旋转结果。 |
| `ReqLeaveId` | `4` | 请求离场。 |
| `RspLeaveId` | `5` | 返回离场结果。 |

- Enum `EnumCard` (`pinata.proto:21`): EC_VOID=0, EC_SKULL=1, EC_GUITAR=2, EC_SOMBRERO=3, EC_MARACAS=4, EC_CHILI=5, EC_A=11, EC_K=12 ... (共 12 项)
- Enum `EnumStage` (`pinata.proto:176`): ES_UNSPECIFIED=0, ES_NORMAL=1, ES_ANTE=2, ES_BUY_FREE=3, ES_BUY_SUPER=4

**Messages**:

- `ReqScene` (`pinata.proto:37`) — 客户端请求进场或断线同步；身份来自网关认证会话。
- `RspScene` (`pinata.proto:40`) — 服务端返回玩家当前快照及上一笔已确认的下注结果。
- `Rule` (`pinata.proto:52`) — 当前可用的基础投注档位。
- `UserData` (`pinata.proto:58`) — 玩家当前玩法状态。
- `ReqBet` (`pinata.proto:63`) — 客户端申请一次旋转；免费续转由服务端按玩家状态判定。
- `RspBet` (`pinata.proto:71`) — 服务端返回一次旋转的受理结果；成功时包含全部级联和最终结算。
- `RoundInfo` (`pinata.proto:89`) — 单幅盘面和该盘中奖线。
- `Card` (`pinata.proto:96`) — 盘面中的单个格子。
- `WinLine` (`pinata.proto:103`) — 当前盘面的一条中奖线。
- `ReqLeave` (`pinata.proto:109`) — 客户端请求离开当前玩法。
- `RspLeave` (`pinata.proto:112`) — 服务端告知离场处理结果；未使用的免费次数保留。
- `ReqRecordDetail` (`pinata.proto:117`) — POST /user/pinata_record_detail 的客户端请求。记录列表复用 /user/game_records。
- `RspRecordDetail` (`pinata.proto:123`) — logdb → API 的只读 RPC 回包，同时描述客户端详情 JSON。 HTTP 使用 json_name，枚举输出数字，并显式输出零值及空数组，含 complete=false。
- `RecordDetail` (`pinata.proto:132`) — 一个 gameNo 覆盖一次基础旋转及其触发的全部免费旋转。
- `RecordSpin` (`pinata.proto:142`) — 历史记录中的一次旋转。
- `RecordBoard` (`pinata.proto:154`) — 历史旋转中的一幅盘面。
- `RecordCard` (`pinata.proto:161`) — 历史盘面中的一个格子。
- `RecordLine` (`pinata.proto:168`) — 历史盘面中的一条中奖线。
- `StageTotal` (`pinata.proto:185`) — 单个模式下的玩家历史累计投注与返奖（分）。
- `PendingSpin` (`pinata.proto:191`) — 付费局预抽出的单次待播放免费旋转（已按触发时的配置快照完成结算）。
- `PlayerState` (`pinata.proto:199`) — 玩法服保存到玩家 slot_data 的花市快照；仅在钱包确认后推进。

### `player_population.proto`

- package: `slotgame.population` | go_package: `server/pb;pb`

- Enum `PopulationStatType` (`player_population.proto:5`): POPULATION_STAT_UNSPECIFIED=0, POPULATION_STAT_ONLINE=1, POPULATION_STAT_INGAME=2

**Messages**:

- `PlayerPopulationReport` (`player_population.proto:12`) — A complete session count, sent to admin while the reporting instance runs.

### `release_index.proto`

- package: `slotgame.release` | go_package: `server/pb;pb`

- Enum `CIBuildState` (`release_index.proto:4`): CI_BUILD_UNSPECIFIED=0, CI_BUILD_QUEUED=1, CI_BUILD_RUNNING=2, CI_BUILD_SUCCEEDED=3, CI_BUILD_FAILED=4, CI_BUILD_INTERRUPTED=5

**Messages**:

- `ReleaseImage` (`release_index.proto:12`)
- `CIRelease` (`release_index.proto:13`)
- `CIBuildService` (`release_index.proto:26`)
- `ReleaseIndex` (`release_index.proto:27`)

### `robot_test.proto`

- package: `slotgame.robot_test` | go_package: `server/pb;pb` | imports: `internal.proto`

- Enum `RobotTestCommand` (`robot_test.proto:6`): ROBOT_TEST_COMMAND_UNSPECIFIED=0, ROBOT_TEST_START=1
- Enum `RobotTestStatus` (`robot_test.proto:10`): ROBOT_TEST_STATUS_UNSPECIFIED=0, ROBOT_TEST_RUNNING=1, ROBOT_TEST_COMPLETED=2, ROBOT_TEST_FAILED=3

**Messages**:

- `RobotTestRequest` (`robot_test.proto:16`)
- `RobotTestRecord` (`robot_test.proto:23`)
- `RobotTestResponse` (`robot_test.proto:35`)
- `RobotTestResult` (`robot_test.proto:40`)

### `service_catalog.proto`

- package: `slotgame.catalog` | go_package: `server/pb;pb`

- Enum `CatalogUpdateMode` (`service_catalog.proto:4`): CATALOG_UPDATE_UNSPECIFIED=0, CATALOG_UPDATE_DRAIN=1, CATALOG_UPDATE_RESTART=2

**Messages**:

- `CatalogBuild` (`service_catalog.proto:9`)
- `CatalogInstance` (`service_catalog.proto:15`)
- `CatalogService` (`service_catalog.proto:25`)
- `ServiceCatalog` (`service_catalog.proto:34`)

### `service_control.proto`

- package: `slotgame.control` | go_package: `server/pb/control;control`

- Enum `ServiceAction` (`service_control.proto:6`): SERVICE_ACTION_UNSPECIFIED=0, SERVICE_ACTION_STOP=1, SERVICE_ACTION_START=2

**Messages**:

- `ServiceTarget` (`service_control.proto:11`)
- `ServiceControlRequest` (`service_control.proto:15`)
- `ServiceControlResult` (`service_control.proto:20`)
- `ServiceControlResponse` (`service_control.proto:25`)

### `superAce.proto`

- package: `superAce` | go_package: `server/pb/superAce;superAce`

- Enum `GameEvent` (`superAce.proto:4`): GameEventUnspecified=0, C_Scene=1001, S_Scene=1, C_Bet=2, S_Bet=3, C_Leave=4, S_Leave=5, Nft_Jackpot=6
- Enum `EnumCard` (`superAce.proto:14`): VOID=0, PIECE=1, FLOWER=2, HEART=3, BLACK=4, J=5, Q=6, K=7 ... (共 12 项)
- Enum `EnumReward` (`superAce.proto:28`): NULL=0, NORMAL=1, BIG=2, SUPER=3, MEGA=4, FREE=5, Jackpot=6
- Enum `ErrCode` (`superAce.proto:37`): Success=0, LarkBalance=1, Accounting=2, UnKnown=3, Frequently=4
- Enum `EnumWeightMod` (`superAce.proto:44`): ReelMode=0, WeightMode=1

**Messages**:

- `Scene` (`superAce.proto:48`)
- `Rule` (`superAce.proto:59`)
- `UserData` (`superAce.proto:66`)
- `BetReq` (`superAce.proto:74`)
- `Card` (`superAce.proto:79`)
- `BigWildRInfo` (`superAce.proto:83`)
- `IconOdd` (`superAce.proto:87`)
- `RoundInfo` (`superAce.proto:91`)
- `BetResp` (`superAce.proto:100`)
- `LeaveResp` (`superAce.proto:119`)
- `NtfJackpot` (`superAce.proto:122`)
- `SuperAcePlayerData` (`superAce.proto:127`)
- `SuperAceGameEnd` (`superAce.proto:141`)
- `SuperAceConfig` (`superAce.proto:151`)
- `OddsMeta` (`superAce.proto:168`)
- `IconMeta` (`superAce.proto:172`)
- `MetaWeight` (`superAce.proto:176`)
- `ColWeight` (`superAce.proto:180`)
- `ColIcons` (`superAce.proto:184`)
- `JpConfig` (`superAce.proto:188`)
- `Empty` (`superAce.proto:204`) — 当前项目玩法主命令与服务发现类型。 Service ID is defined once as pb.ServerType.ST_SuperAce in internal.proto (10101).
- `WaterLevel` (`superAce.proto:205`)
- `ReelsControl` (`superAce.proto:206`)
- `Reel` (`superAce.proto:207`)
- `ReelSet` (`superAce.proto:208`)
- `RuntimeConfig` (`superAce.proto:210`) — 启动时由game_config_10101的Excel JSON快照及实例运行参数填充；消息仍使用protobuf。
- `PlayerState` (`superAce.proto:220`) — 作为protobuf二进制的base64值放入既有users.slot_data JSON列，键为10101。
- `SharedState` (`superAce.proto:233`)
- `ActiveSession` (`superAce.proto:241`)

### `test_board.proto`

- package: `slotgame.test_board` | go_package: `server/pb;pb` | imports: `internal.proto`

- Enum `BoardAction` (`test_board.proto:5`): BOARD_UNSPECIFIED=0, BOARD_SET=1, BOARD_CLEAR=2

**Messages**:

- `BoardCell` (`test_board.proto:6`)
- `TestBoardRequest` (`test_board.proto:7`)
- `TestBoardResponse` (`test_board.proto:13`)
