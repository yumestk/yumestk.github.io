export const projects = [
  {
    "id": "shionari",
    "name": "Shionari",
    "summary": "把喜欢的 Galgame 收进自己的档案馆。",
    "detail": "本地整理作品、记录游玩时间，写下手记。最近的 Windows 构建在处理书库迁移和备份恢复。",
    "status": "Windows 预发布",
    "stack": [
      "Go",
      "Windows"
    ],
    "image": null,
    "url": "https://github.com/yumestk/shionari"
  },
  {
    "id": "vediomind",
    "name": "VedioMind",
    "summary": "带着问题看长视频，沿着引用跳回原片。",
    "detail": "把字幕和课件 OCR 对齐到时间轴。问答和笔记都能回到那几秒，核对 AI 到底看到了什么。",
    "status": "公开项目",
    "stack": [
      "Java",
      "Spring Boot",
      "Qdrant"
    ],
    "image": "/images/projects/video.jpg",
    "url": "https://github.com/yumestk/VideoMind"
  },
  {
    "id": "campusgo",
    "name": "CampusGo",
    "summary": "一张校园跑腿单，同时有人抢，最后算谁的？",
    "detail": "用 Redis 预占，MySQL 条件更新决定谁接单。再用定时消息和数据库扫描处理超时、转派与退款。",
    "status": "工程实践",
    "stack": [
      "Go",
      "MySQL",
      "RocketMQ"
    ],
    "image": "/images/projects/campusgo.jpg",
    "url": "https://github.com/yumestk/CampusGo"
  },
  {
    "id": "kotonoha",
    "name": "Kotonoha",
    "summary": "按住 Option 或 Alt，就地查一个英文单词。",
    "detail": "实验用浏览器提取页面上的词，通过 IndexedDB 查询精简版 English Wiktionary。",
    "status": "取词实验",
    "stack": [
      "JavaScript",
      "IndexedDB"
    ],
    "image": null,
    "url": "https://github.com/yumestk/kotonoha"
  },
  {
    "id": "cloudkumo",
    "name": "CloudKumo",
    "summary": "Pod 没准备好，新的请求还会发过去吗？",
    "detail": "对照 Kubernetes 实验与 Go 命令行原型，追踪 Readiness、EndpointSlice 和 Service 的变化。模拟器仍在规划。",
    "status": "Phase 0 研究",
    "stack": [
      "Kubernetes",
      "Go"
    ],
    "image": null,
    "url": "https://github.com/yumestk/cloudkumo"
  }
]

export const prs = [
  {
    "area": "AI 推理",
    "title": "让扩缩容器读取配置的指标路径",
    "detail": "Pod 的指标不一定在 /metrics。把配置的路径传到采集器，重试时也用同一地址。",
    "repo": "vllm-project/aibrix",
    "number": 3928,
    "url": "https://github.com/vllm-project/aibrix/pull/3928",
    "state": "merged",
    "date": "2026-12-19"
  },
  {
    "area": "桌面 Agent",
    "title": "让键盘授权的目标应用可见",
    "detail": "在浮窗标明哪一个应用可以接收连续输入，授权失效时撤下提示。",
    "repo": "Valen-Team/open-skydive",
    "number": 113,
    "url": "https://github.com/Valen-Team/open-skydive/pull/113",
    "state": "merged",
    "date": "2026-12-18"
  },
  {
    "area": "知识库",
    "title": "让 PPTX 解析结果保留幻灯片出处",
    "detail": "独立解析器按演示顺序读取幻灯片，保留内容块对应的页码和总页数，方便回查。",
    "repo": "oceanbase/powercontext",
    "number": 2980,
    "url": "https://github.com/oceanbase/powercontext/pull/2980",
    "state": "merged",
    "date": "2026-12-10"
  },
  {
    "area": "Go 网络",
    "title": "避免并发写入打断 TCP 批次",
    "detail": "在缺少向量写保护的路径上，让单次发送和批量发送共用连接写锁，避免包头、包体之间混入另一条消息。",
    "repo": "AlexStocks/getty",
    "number": 210,
    "url": "https://github.com/AlexStocks/getty/pull/210",
    "state": "merged",
    "date": "2026-12-09"
  },
  {
    "area": "RPC",
    "title": "让 OpenAPI 参数错误传回调用方",
    "detail": "把生成器的参数解析错误向上返回，让调用方知道格式选项有误。",
    "repo": "apache/dubbo-go",
    "number": 3776,
    "url": "https://github.com/apache/dubbo-go/pull/3776",
    "state": "merged",
    "date": "2026-10-22"
  },
  {
    "area": "桌面 Agent",
    "title": "补一个可复现的 MCP 预演示例",
    "detail": "用 live 关闭时的滚动请求，演示如何先检查动作而不实际控制桌面。",
    "repo": "Valen-Team/open-skydive",
    "number": 100,
    "url": "https://github.com/Valen-Team/open-skydive/pull/100",
    "state": "merged",
    "date": "2026-12-17"
  },
  {
    "area": "Go 并发",
    "title": "修复启动期间关闭连接时的自等待",
    "detail": "避免启动清理路径等待自己结束，同时说明任务池的限制。",
    "repo": "AlexStocks/getty",
    "number": 168,
    "url": "https://github.com/AlexStocks/getty/pull/168",
    "state": "merged",
    "date": "2026-11-12"
  },
  {
    "area": "Go 网络",
    "title": "让已重置的会话释放连接池名额",
    "detail": "客户端选取连接时排除已经重置的会话，为后续连接腾出位置。",
    "repo": "AlexStocks/getty",
    "number": 163,
    "url": "https://github.com/AlexStocks/getty/pull/163",
    "state": "merged",
    "date": "2026-11-01"
  }
]

export const shelf = [
  {
    "title": "WHITE ALBUM 2",
    "kind": "Visual Novel",
    "rating": 9.9,
    "cover": "/images/collection/white-album-2.jpg"
  },
  {
    "title": "Ever17",
    "kind": "Visual Novel",
    "rating": 9.7,
    "cover": "/images/collection/ever17.jpg"
  },
  {
    "title": "素晴らしき日々",
    "kind": "Visual Novel",
    "rating": 9.3,
    "cover": "/images/collection/subahibi.jpg"
  },
  {
    "title": "Remember11",
    "kind": "Visual Novel",
    "rating": 9.1,
    "cover": "/images/collection/remember11.jpg"
  },
  {
    "title": "無罪モラトリアム",
    "kind": "Music",
    "artist": "椎名林檎 (Sheena Ringo)",
    "year": 1999,
    "rating": null,
    "cover": "/images/collection/muzai-moratorium.jpg"
  }
]