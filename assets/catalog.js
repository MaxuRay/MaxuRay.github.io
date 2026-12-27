window.MAXR_APPS = [
  {
    "id": "oneray",
    "name": "OneRay",
    "cn": "睿",
    "ver": "2.1.5.9",
    "cat": 1,
    "tag": [
      "工具总览",
      "App hub"
    ],
    "desc": [
      "打开其他五款工具，查阅历次更新。",
      "Explore five tools and their development history."
    ],
    "features": [
      [
        "打开工具",
        "在同一个窗口里启动睿港、睿序、睿存、睿管或睿核。",
        "One launcher",
        "Open RayPort, RayOrder, RayDisk, RayGuard and RayCore."
      ],
      [
        "用途",
        "按用途查找工具，了解它们各自负责什么。",
        "App guide",
        "See what each tool does and how they work together."
      ],
      [
        "更新记录",
        "查看每个版本新增的功能和修复的问题。",
        "Version history",
        "Explore the development timeline and release notes."
      ]
    ],
    "palette": "hub",
    "changes": [
      {
        "date": "2026-12-20",
        "summary": [
          "鼠标移过多行文字时，光晕不再断开。移开后，边框高亮也会消失。",
          "Fixed broken pointer highlights and stuck hover borders."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "调整了外观选项的分段样式、键盘焦点提示和产品菜单圆角处的高光。",
          "Improved the appearance selector, keyboard focus and product menus."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "调整首页数字和日期的排版、侧栏高光和两种主题的选中样式。修复数字动画中断后数值显示不全的问题。",
          "Refined dates, home stats and sidebar lighting. Fixed interrupted number animations."
        ]
      }
    ]
  },
  {
    "id": "rayport",
    "name": "RayPort",
    "cn": "睿港",
    "ver": "2.1.32.14",
    "cat": 1,
    "tag": [
      "桌面侧栏",
      "Desktop panel"
    ],
    "desc": [
      "看时间、查电脑状态，顺手打开常用软件。",
      "Check system activity and launch apps."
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
        "date": "2026-12-24",
        "summary": [
          "将各栏卡片的间距统一为 8 DIP。“额度”标题和展开按钮并排放在左上角，缩短标签，留出显示时间的位置。",
          "Standardized the gap between panel cards at 8 DIP. Restored the quota label and moved the fold control next to it."
        ]
      },
      {
        "date": "2026-12-23",
        "summary": [
          "在额度区左上角加了主题色竖线，折叠按钮移到左侧，与其他栏目对齐。",
          "Added the section accent and aligned the fold control with the other panels."
        ]
      },
      {
        "date": "2026-12-23",
        "summary": [
          "拖动时段选择器时，只有右上角的绿色数字会跟着滑动，其他额度信息保持原位。",
          "Kept the quota text still while the green figure follows the time selector."
        ]
      }
    ]
  },
  {
    "id": "rayorder",
    "name": "RayOrder",
    "cn": "睿序",
    "ver": "2.1.12.13",
    "cat": 2,
    "tag": [
      "素材管理",
      "Photo files"
    ],
    "desc": [
      "移动照片后，帮 Lightroom Classic 和 Photoshop 找到原片。",
      "Relink photos after moving folders."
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
        "date": "2026-12-21",
        "summary": [
          "调亮了进度条从蓝紫到青色的渐变，略微降低饱和度，保留柔和的波峰和收尾弧线。",
          "Restored a brighter blue-to-cyan gradient with a softer crest."
        ]
      },
      {
        "date": "2026-12-21",
        "summary": [
          "进度条改用浅青和淡蓝紫，波峰和末端的弧线更平缓。上传越快，色带流动得越快。",
          "Matched the progress animation speed to the upload rate."
        ]
      },
      {
        "date": "2026-12-21",
        "summary": [
          "去掉了进度条上的流星和拖尾，改用整条色带向云端流动来表示上传方向，末端以交错的弧线收尾。",
          "Replaced the comet tail with smooth curves that flow toward the cloud."
        ]
      }
    ]
  },
  {
    "id": "raydisk",
    "name": "RayDisk",
    "cn": "睿存",
    "ver": "2.1.22.16",
    "cat": 2,
    "tag": [
      "硬盘检测",
      "Drive health"
    ],
    "desc": [
      "检查硬盘健康状况，排查外接盘弹不出来的原因。",
      "Check drive health and safely eject devices."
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
        "date": "2026-12-20",
        "summary": [
          "鼠标移过多行文字时，光晕不再断开。移开后，边框高亮也会消失。",
          "Fixed breaks in the pointer highlight between text lines and leftover hover borders."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "提高了深色模式下日志和磁盘详情页的文字对比度，统一了菜单的选中效果。",
          "Increased text contrast in dark logs and disk details."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "针对高缩放比例的屏幕，重新安排了磁盘卡片、操作按钮和磨砂侧栏的位置。",
          "Refined disk cards, controls and the glass sidebar for high-DPI displays."
        ]
      }
    ]
  },
  {
    "id": "rayguard",
    "name": "RayGuard",
    "cn": "睿管",
    "ver": "2.1.10.19",
    "cat": 3,
    "tag": [
      "设备管理",
      "Devices"
    ],
    "desc": [
      "查看电脑配置和外设连接记录。",
      "Review system details and connected devices."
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
        "date": "2026-12-20",
        "summary": [
          "鼠标移过多行文字时，光晕不再断开。移开后，边框高亮也会消失。",
          "Fixed gaps in the glow between text rows and stray hover borders."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "修复了设备列表中长名称和设备类型显示不全的问题，调整了操作菜单的响应效果。",
          "Kept long device names and types legible and updated the menu feedback."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "修复了首次加载设备列表时的异常，调整了高缩放比例下的布局，并改进了概览、文件整理和默认打开方式页面。",
          "Fixed device list initialization and high-DPI layouts in the system and storage views."
        ]
      }
    ]
  },
  {
    "id": "raycore",
    "name": "RayCore",
    "cn": "睿核",
    "ver": "2.2.18.11",
    "cat": 3,
    "tag": [
      "日志与诊断",
      "Diagnostics"
    ],
    "desc": [
      "在同一个窗口里对照各款软件的日志和版本。",
      "Review family logs, versions and diagnostics."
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
        "date": "2026-12-20",
        "summary": [
          "修复了 AI 诊断页开关上的文字重叠问题。重绘开关时会先清除背景，避免残留其他控件的文字。",
          "Fixed overlapping text on AI diagnostics switches."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "鼠标移过多行文字时，光晕不再断开。移开后，边框高亮也会消失。",
          "Corrected gaps in pointer highlights and leftover hover borders."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "调整了更新日志的搜索栏和菜单高亮效果，改写了“关于”页的说明。",
          "Refined release search, the About page and menu highlights."
        ]
      }
    ]
  }
];
