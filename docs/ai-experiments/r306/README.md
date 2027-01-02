# R306 — 验证工作流无损压缩维护

本轮仅维护验证基础设施。GitHub [官方工作流限制](https://docs.github.com/en/actions/reference/limits) 明确超过500KB的单个工作流不会启动；[官方 YAML anchor/alias 文档](https://docs.github.com/en/actions/reference/workflows-and-actions/reusing-workflow-configurations) 明确支持复用映射。前一轮验证工作流实际461365字节、43个jobs、546个steps；每增加一项真实门槛会继续消耗余量。不是玩法、牌池、价格或AI更新，正式 v254/v6、原生代码、旧存档、全部实验原档和种子账本及正式Pages定义逐字节不变，不消费自然样本。

`python scripts/compact-validation-workflow.py compact original.yml compact.yml` 仅共享重复且实际能够节省字节的**完整原始step映射**，不使用YAML merge keys、不重新序列化YAML，不改命令、顺序、权限、runner、timeout、输入或表达式。`expand compact.yml original.yml` 精确恢复输入文件；`verify original.yml compact.yml` 要求逐字节恢复且确定性canonical压缩相等；`self-test` 检查完整mapping、多行字面量/表达式、5种恶意变异、重复压缩拒绝。输入输出不得同一路径且输出不得覆盖已有文件。工具目前专门支持本仓库现有的 block YAML workflow/job/step布局，而非通用YAML格式转换器，遇到未支持的step/外部anchor直接拒绝。

在既有真实R305完整工作流（不可变CI提交16ceb90154fd4621cde00d346d8e828a437b0036）上，461365→206893字节（节省254472/55.2%），9 anchors、294 aliases、0 merge keys。展开精确原SHA一致；独立解析对映射/序列顺序、节点tag/scalar值逐个比较完全一致，共43 jobs、546 steps、458 run步骤及44真实browser命令。原工作流的guard命令、alias、timeout三种人为变异在隔离副本上实际拒绝。详细哈希见 `parent-compaction-proof.json`。

后续 CI generator 必须遵循 **expand → 正常候选ref/tree及历史祖先/guard更新 → 严格旧门槛结构逆变换和新增门槛审查 → compact → verify（逐字节恢复） → 完整真实 hosted CI**。不可直接拿压缩YAML做旧文本替换；不得删除、合并或隐去任一历史真实门槛，或以压缩、静态测试或工作流标签代替逐job实际日志；仍要求原43 job、44 distinct command、492真实浏览器、4103原生及既有578 guard/49历史全部验证，必要的维护self-test及新增准确guard另计。
