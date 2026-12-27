window.MAXR_APPS = [
  {
    "id": "oneray",
    "name": "OneRay",
    "cn": "睿",
    "ver": "2.1.5.9",
    "cat": 1,
    "tag": [
      "系列门户",
      "App hub"
    ],
    "desc": [
      "从一个入口打开五款工具，浏览家族历史。",
      "Explore five tools and their development history."
    ],
    "features": [
      [
        "统一入口",
        "从一处打开睿港、睿序、睿存、睿管和睿核。",
        "One launcher",
        "Open RayPort, RayOrder, RayDisk, RayGuard and RayCore."
      ],
      [
        "家族分工",
        "按用途了解五款工具如何配合。",
        "App guide",
        "See what each tool does and how they work together."
      ],
      [
        "版本记录",
        "回看开发历程与每次升级的变化。",
        "Version history",
        "Explore the development timeline and release notes."
      ]
    ],
    "palette": "hub",
    "changes": [
      {
        "date": "2026-12-20",
        "summary": [
          "修复鼠标光晕在透明文字行间分段、悬停边框局部残留的问题。",
          "Fixed broken pointer highlights and stuck hover borders."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "优化外观分段控件、键盘焦点和产品菜单的圆角高光。",
          "Improved the appearance selector, keyboard focus and product menus."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "优化首页统计与日期排版、侧栏玻璃高光和深浅色选中反馈，修复数字动效中断后显示不完整。",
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
      "看一眼电脑状态，顺手打开常用软件。",
      "Check system activity and launch apps."
    ],
    "features": [
      [
        "桌面时钟",
        "查看时间和电脑运行状态。",
        "Desktop clock",
        "See the time and system activity at a glance."
      ],
      [
        "常用入口",
        "把常用软件放到桌面侧栏，随手打开。",
        "Quick access",
        "Launch everyday apps without leaving the desktop."
      ],
      [
        "侧栏交互",
        "用磨砂玻璃和收放动效，减少侧栏对桌面的遮挡。",
        "Panel controls",
        "Collapse the translucent sidebar to make room for work."
      ]
    ],
    "palette": "panel",
    "changes": [
      {
        "date": "2026-12-24",
        "summary": [
          "优化：统一各栏目卡片间距为8DIP。在额度区左上方增加“额度”文字并将展开按钮移至其旁，紧凑标签以保留时间提示",
          "Standardized the gap between panel cards at 8 DIP. Restored the quota label and moved the fold control next to it."
        ]
      },
      {
        "date": "2026-12-23",
        "summary": [
          "样式：额度区左上角补齐主题色竖条，折叠按钮移至栏目左侧并与其他分区一致",
          "Added the section accent and aligned the fold control with the other panels."
        ]
      },
      {
        "date": "2026-12-23",
        "summary": [
          "修复：拖动时段胶囊时只让右上方绿色数字按比例平滑滑动，其余额度正文保持固定",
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
      "照片换了位置，帮 Lightroom 和 Photoshop 找回原片。",
      "Relink photos after moving folders."
    ],
    "features": [
      [
        "素材追踪",
        "跟踪原片和 PSD 文件的位置。",
        "Asset tracking",
        "Keep track of original photos and PSD files."
      ],
      [
        "重新关联",
        "移动文件夹后，帮 Lightroom Classic 和 Photoshop 找回原片。",
        "Relinking",
        "Reconnect Lightroom Classic and Photoshop to moved files."
      ],
      [
        "单向同步",
        "把本地目录里的文件同步至夸克网盘。",
        "One-way sync",
        "Sync a local folder to Quark Drive."
      ]
    ],
    "palette": "archive",
    "changes": [
      {
        "date": "2026-12-21",
        "summary": [
          "优化：恢复蓝紫至青色的明亮渐变，适当降低饱和度，保留柔和波峰与曲线末端",
          "Restored a brighter blue-to-cyan gradient with a softer crest."
        ]
      },
      {
        "date": "2026-12-21",
        "summary": [
          "优化：同步进度条采用低饱和蓝紫和浅青渐变，柔化波峰及弧形末端，随上传速率平滑调整流速",
          "Matched the progress animation speed to the upload rate."
        ]
      },
      {
        "date": "2026-12-21",
        "summary": [
          "优化：同步进度末端改为交错的柔和弧线，移除流星和拖尾，由色带整体向云端流动表示方向",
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
      "磁盘健康",
      "Drive health"
    ],
    "desc": [
      "检查硬盘健康，安全弹出外接盘。",
      "Check drive health and safely eject devices."
    ],
    "features": [
      [
        "磁盘体检",
        "读取 SMART 和 NVMe 状态，检查硬盘健康。",
        "Health checks",
        "Review SMART and NVMe drive health."
      ],
      [
        "安全弹出",
        "识别外接硬盘，弹出失败时定位占用进程。",
        "Safe removal",
        "See which process is preventing a drive from ejecting."
      ],
      [
        "读写与扫描",
        "测试速度，扫描全盘并保留结构化日志。",
        "Drive tests",
        "Test speed, scan the disk and keep structured logs."
      ]
    ],
    "palette": "disk",
    "changes": [
      {
        "date": "2026-12-20",
        "summary": [
          "修复鼠标光晕在透明文字行间分段、悬停边框局部残留的问题。",
          "Fixed breaks in the pointer highlight between text lines and leftover hover borders."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "改进深色日志和磁盘详情的文字对比度，统一菜单反馈。",
          "Increased text contrast in dark logs and disk details."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "优化高缩放下的磁盘卡片、操作按钮和玻璃侧栏布局。",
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
      "查看电脑信息与设备接入历史。",
      "Review system details and connected devices."
    ],
    "features": [
      [
        "电脑概览",
        "查看硬件配置、运行状态和更新。",
        "System overview",
        "Inspect system settings, activity and updates."
      ],
      [
        "外设历史",
        "回看接入过的设备和对应接口。",
        "Device history",
        "Review previously connected devices and ports."
      ],
      [
        "系统整理",
        "清理或归档文件，检查并恢复默认打开方式。",
        "System cleanup",
        "Archive files, recover storage and repair file associations."
      ]
    ],
    "palette": "device",
    "changes": [
      {
        "date": "2026-12-20",
        "summary": [
          "修复鼠标光晕在透明文字行间分段、悬停边框局部残留的问题。",
          "Fixed gaps in the glow between text rows and stray hover borders."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "修复接口设备表长名称与设备类型裁切，更新菜单反馈。",
          "Kept long device names and types legible and updated the menu feedback."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "修复设备列表初始化时的异常及高缩放下的布局问题，改善概览、整理和打开方式页面。",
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
      "日志诊断",
      "Diagnostics"
    ],
    "desc": [
      "集中查看家族日志、版本和诊断信息。",
      "Review family logs, versions and diagnostics."
    ],
    "features": [
      [
        "日志中心",
        "汇总五组软件日志与摘要。",
        "Log center",
        "Read five sets of logs and their summaries in one place."
      ],
      [
        "版本与诊断",
        "检查六款软件版本，结合 AI 诊断信息排查问题。",
        "Versions and diagnostics",
        "Review six app versions alongside AI diagnostics."
      ],
      [
        "睿港工作区",
        "集中开发、预览、联调和构建桌面侧栏。",
        "RayPort workspace",
        "Develop, preview, debug and build the desktop panel."
      ]
    ],
    "palette": "log",
    "changes": [
      {
        "date": "2026-12-20",
        "summary": [
          "修复 AI 诊断页开关文字叠印：开关自绘前先铺底，消除双缓冲残留的其他控件文字",
          "Fixed overlapping text on AI diagnostics switches."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "修复鼠标光晕在透明文字行间分段、悬停边框局部残留的问题。",
          "Corrected gaps in pointer highlights and leftover hover borders."
        ]
      },
      {
        "date": "2026-12-20",
        "summary": [
          "调整升级日志查找栏、关于说明与菜单高光。",
          "Refined release search, the About page and menu highlights."
        ]
      }
    ]
  }
];
