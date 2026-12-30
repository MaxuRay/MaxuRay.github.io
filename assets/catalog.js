window.MAXR_APPS = [
  {
    "id": "rayorder",
    "name": "RayOrder",
    "cn": "睿序",
    "ver": "",
    "cat": 2,
    "tag": [
      "素材管理",
      "Photo files"
    ],
    "desc": [
      "照片换了地方，帮 Lightroom 找回原片。",
      "Help Lightroom find the originals when photos move."
    ],
    "features": [
      [
        "追踪文件",
        "记录原片和 PSD 文件的位置，方便日后查找。",
        "Asset tracking",
        "Keep track of original photos and PSD files."
      ],
      [
        "重新关联",
        "文件夹换了位置，可以按记录重新关联原片。",
        "Relinking",
        "Reconnect Lightroom Classic and Photoshop to moved files."
      ],
      [
        "单向同步",
        "把指定文件夹里的素材从电脑同步到夸克网盘。",
        "One-way sync",
        "Sync a local folder to Quark Drive."
      ]
    ],
    "palette": "archive",
    "changes": [
      {
        "date": "2026-12-20",
        "summary": [
          "照片搬了家，原片去哪儿了？ 把照片挪到另一个文件夹，Lightroom Classic 还在老地方找。后来我把睿联的文件追踪放进了睿序。整理完照片，还能顺着记录找回原片的位置。",
          "Where did the originals go? After a move, Lightroom Classic still looked in the old folder. I brought file tracking into RayOrder so I could trace where each original went."
        ]
      }
    ]
  },
  {
    "id": "raydisk",
    "name": "RayDisk",
    "cn": "睿存",
    "ver": "",
    "cat": 2,
    "tag": [
      "硬盘检测",
      "Drive health"
    ],
    "desc": [
      "移动硬盘弹不出来时，看看是哪个程序在用它。",
      "Find out what’s keeping a drive busy before you unplug it."
    ],
    "features": [
      [
        "健康检查",
        "读取 SMART 数据和 NVMe 健康信息。",
        "Health checks",
        "Review SMART and NVMe drive health."
      ],
      [
        "安全弹出",
        "识别外接硬盘。弹出失败时，列出仍在占用它的进程。",
        "Safe removal",
        "See which process is preventing a drive from ejecting."
      ],
      [
        "测速与扫描",
        "测试读写速度，扫描整块硬盘，并将结果分项记入日志。",
        "Drive tests",
        "Test speed, scan the disk and keep structured logs."
      ]
    ],
    "palette": "disk",
    "changes": [
      {
        "date": "2026-12-28",
        "summary": [
          "两块同款硬盘，怎么认出上次那块？ 型号、容量都一样，也可能是两块不同的盘。读不到可靠的序列号，或发现序列号重复时，睿存会停下来让我自己选，旧盘的信任设置也不会跟着过来。",
          "Which drive was it? Two drives can share a model and capacity. If their serial numbers are missing or duplicated, RayDisk lets me choose and keeps old trust settings separate."
        ]
      }
    ]
  },
  {
    "id": "raycore",
    "name": "RayCore",
    "cn": "睿核",
    "ver": "",
    "cat": 3,
    "tag": [
      "日志与诊断",
      "Diagnostics"
    ],
    "desc": [
      "把几款工具的日志、版本和来历放在一起看。",
      "Compare logs, versions and the history of each tool."
    ],
    "features": [
      [
        "日志汇总",
        "把五组软件日志汇集到一处，先读摘要，再看详细记录。",
        "Log center",
        "Read five sets of logs and their summaries in one place."
      ],
      [
        "版本与诊断",
        "核对六款软件的版本，结合 AI 诊断结果查找问题。",
        "Versions and diagnostics",
        "Review six app versions alongside AI diagnostics."
      ],
      [
        "睿港工作区",
        "在同一个工作区里开发、预览、联调和构建睿港侧栏。",
        "RayPort workspace",
        "Develop, preview, debug and build the desktop panel."
      ]
    ],
    "palette": "log",
    "changes": [
      {
        "date": "2026-12-27",
        "summary": [
          "一枚旧图标，能认出是哪款工具吗？ 有些名字换过，图标上的字母也跟着变了。我把历代图标、旧名字和家族分工放到睿核的开发历史里，翻到一张旧截图，就能对照着找。",
          "Recognise that old icon? Names changed, and so did the initials. RayCore brings earlier icons, names and roles together so I can match them to an old screenshot."
        ]
      }
    ]
  },
  {
    "id": "rayguard",
    "name": "RayGuard",
    "cn": "睿管",
    "ver": "",
    "cat": 3,
    "tag": [
      "设备管理",
      "Devices"
    ],
    "desc": [
      "查外设的连接记录，顺手把零散文件归档。",
      "Review device history and put scattered files in order."
    ],
    "features": [
      [
        "电脑概况",
        "查看硬件配置、系统运行情况和更新信息。",
        "System overview",
        "Inspect system settings, activity and updates."
      ],
      [
        "连接记录",
        "查找设备上次用的是哪个接口。",
        "Device history",
        "Review previously connected devices and ports."
      ],
      [
        "文件与应用",
        "清理或归档文件，检查各类文件的默认打开方式，需要时可恢复默认设置。",
        "System cleanup",
        "Archive files, recover storage and repair file associations."
      ]
    ],
    "palette": "device",
    "changes": [
      {
        "date": "2026-12-28",
        "summary": [
          "清理前，我也想知道哪些文件会留下 确认清理或归档时，可以分开查看要处理的文件和跳过的文件。点中一行只是查看路径，确认按钮上的数字才是这次要处理的总数。",
          "What stays behind? Before cleanup or archiving, RayGuard separates planned files from skipped ones. Selecting a row shows its path. The confirmation button gives the full count."
        ]
      }
    ]
  },
  {
    "id": "rayport",
    "name": "RayPort",
    "cn": "睿港",
    "ver": "",
    "cat": 1,
    "tag": [
      "桌面侧栏",
      "Desktop panel"
    ],
    "desc": [
      "一眼看清电脑状态，随手打开常用软件。",
      "Check system activity and open the tools you use most."
    ],
    "features": [
      [
        "桌面时钟",
        "时钟旁边显示电脑的运行状态。",
        "Desktop clock",
        "See the time and system activity at a glance."
      ],
      [
        "快捷启动",
        "常用软件可以固定在侧栏里。",
        "Quick access",
        "Launch everyday apps without leaving the desktop."
      ],
      [
        "侧栏",
        "面板用了半透明的磨砂效果，挡住窗口时可以收起来。",
        "Panel controls",
        "Collapse the translucent sidebar to make room for work."
      ]
    ],
    "palette": "panel",
    "changes": [
      {
        "date": "2026-12-17",
        "summary": [
          "鼠标经过，侧栏就该展开吗？ 那时睿港还叫睿桌。我给侧栏留了两种打开方式，喜欢快一点就把鼠标移过去，怕误触就改成单击。无论选哪种，侧边的小把手都能拖。",
          "Should the panel open on hover? I added a choice between hovering and clicking. The handle stays draggable in either mode."
        ]
      }
    ]
  }
];
