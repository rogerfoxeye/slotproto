# proto 仓库规则

本文件适用于本仓库所有协议，补充工作区根目录的 [AGENTS.md](../AGENTS.md)。

## 消息、编号与字段命名

- 请求使用 `Req<Action>`，对应响应使用 `Rsp<Action>`，主动通知使用 `Ntf<Event>`。同一操作使用相同动作名，例如 `ReqBet` 和 `RspBet`。仅作为消息字段的结构按业务含义命名，例如 `WinLine`。
- 在业务协议包的 `MsgId` 枚举登记子命令。枚举项由消息名加 `Id` 组成，例如 `ReqBetId`、`RspBetId`。零值使用 `<业务名>MsgId_Unspecified`。子命令编号沿用已发布契约。
- 消息名、枚举类型名使用大驼峰，字段使用小驼峰，包括 `gameId`、`requestId`、`lastResult`。新玩法使用独立 protobuf package；Go 包路径沿用 `server/pb/<玩法>`，新玩法的 Go 包名用 `<玩法>pb`，例如 `option go_package = "server/pb/pinata;pinatapb";`。
- 新增协议消息（含空消息）、枚举值（含零值）、消息 ID 和字段时，每一项都必须有独立注释，可写在声明上一行或同一行末尾。消息注释说明用途，请求、响应和通知还须注明发送方向；枚举值说明业务含义；消息 ID 说明对应消息及用途；字段说明含义，涉及金额、坐标、序号或身份时注明单位、取值约定或可信来源。

## 普通业务枚举

枚举类型使用 `Enum<业务名>`，枚举项使用该类型的固定大写缩写前缀、下划线和大写业务名。多词用下划线分隔。同一 protobuf 包中选择可区分的前缀，避免不同枚举的值名冲突。

```proto
enum EnumCard {
  EC_VOID = 0; // 未指定牌面。
  EC_A = 1;    // A 牌；编号仅作命名示例。
}
```

新普通枚举显式定义零值并说明含义。已发布枚举保留原有数字和零值语义。示例中的 1 不能覆盖具体玩法中已分配给 A 的编号。消息编号遵循上一节的 MsgId 约定。

## 错误码集中管理

- 所有对外或跨服务协议使用的错误码统一在仓库根目录 `errorcode.proto` 定义。包含错误码字段的业务 proto 直接 `import "errorcode.proto";`，字段引用该文件声明的枚举类型。业务文件不得另设本地错误码表。通用错误优先复用已有定义。
- 公共 `pb.Code` 建议迁移时保留 protobuf 全名；对于成功值或同号含义不同的历史契约，可在同一文件中分别保留具名枚举。历史登录成功为 200，而通用成功为 0，两者不能直接互换。
- 迁移前逐字段核对编号、线类型、枚举数值与成功语义。同步检查生成代码、符号引用、按名编码的 JSON 和持久化数据。命名规则本身不授权重新编号或改变既有行为。
- 当前仓库的 `internal.proto`、`client.proto` 和 `superAce.proto` 尚有待迁移定义。本节约定目标结构；首次落地公共文件时同步处理引用与生成路径，避免循环导入。

## 游戏 ID 与玩法服务类型

- 每款游戏对应唯一的玩法服务类型。游戏 ID 统一在 `internal.proto` 的 `pb.ServerType` 中登记一次。现有 SuperAce 使用 `ST_SuperAce = 10101`；新增花市协议时在同一枚举登记 `ST_Pinata = 10102`。各玩法协议和公共模块引用该定义，不另建同值的 `GameId` 枚举。
- game、slotadmin 等协议使用方在业务逻辑和常量定义中引用生成的枚举，例如 `pb.ServerType_ST_SuperAce`。字段需要整数时从枚举值转换。业务代码构造 SQL 查询时，通过绑定参数传入枚举值，禁止在业务常量或 SQL 中硬编码游戏 ID。
- 玩法消息的 `FrameMsg.mainCmd` 和服务注册类型取该玩法的 `ServerType` 值；`FrameMsg.subCmd` 取对应业务包的 `MsgId`。例如花市下注使用主命令 10102 和子命令 `ReqBetId`。
- 部署实例 ID 用于同一服务类型下的实例寻址。例如 `superace-100` 和 `superace-200` 的实例 ID 分别为 100 和 200，游戏 ID 均为 10101。扩容时沿用已登记的游戏 ID。

## 协议地图

- 本仓协议总览与枚举/消息索引位于 `docs/repo-map.md`；查找 `ServerType`、`MsgId`、错误码或消息定义前优先查阅，或运行 `node generate-repo-map.mjs --filter <关键字>` 局部过滤。
- 新增、删除或重命名 `.proto` 文件、消息或枚举后，执行 `node generate-repo-map.mjs` 同步刷新 `docs/repo-map.md`，不得手工编辑生成内容。
