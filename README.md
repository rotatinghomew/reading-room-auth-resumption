# 身份库故障恢复后的分馆受控开通

本地联调使用 Node.js 22 和 npm，依赖均来自运行时标准库。所有资料由合成的登记、时点和来路组成，凭据只用于本机联调。

运行 `npm ci --offline --no-audit --no-fund` 确认锁定依赖，`npm test` 校核资料接口和参与方样例。运行 `npm run fixture` 启动资料服务，默认监听 127.0.0.1:4176，可用 PARTNER_PORT 改端口。资料端仅供本地联调。

GET /__partner 返回当前资料时点、UTC 时钟和可用时点。POST /__partner/scene 接收含字符串 scene 的 JSON，切换后开始的请求从新资料读取。可用时点为 lostHost、newDeskEvents、pagesFilled。同一进程复制或切换资料不会替业务接入方保管状态。fixtures/partner.json 包含源数据与接口应答。

## 恢复资料边界
GET /restore/backup 是带各分馆末次纳入序号的备份，附本地校验样例。校验器为 UTF-8 口令和 UTF-8 salt 的 scrypt 十六进制结果（N=1024、r=8、p=1、32 字节）。generation 表示口令校验材料对应的世代。GET /restore/journal 的签名包用 Base64URL 封装原 JSON 和签名。after 不含，through 含，页的序号流独立于其他分馆。重置只表达世代变化，不携带新口令材料。
GET /restore/card-watermark 是发卡端声称已经发出的最新变更点。GET /restore/issuers 是当前签发台和生效世代的权威登记，reportedOnline 只表达设备连通性。GET /restore/desk 是本地核验台签名的本人身份与重设用途。
