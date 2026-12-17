/**
 * Single source of truth for Phạm Anh Tuấn's Personal Portfolio.
 * Loaded via classic <script defer> so both HTTP hosting and local file:// work natively.
 */
window.PORTFOLIO_DEFAULT_DATA = {
  profile: {
    name: 'Phạm Anh Tuấn',
    shortName: 'Anh Tuấn',
    monogram: 'AT',
    dob: '23/08/2003',
    location: 'Hà Nội, Việt Nam',
    role: 'Lập trình viên Full-Stack & Backend (PHP / Node.js)',
    availability: 'Sẵn sàng hợp tác dự án & cơ hội Full-time',
    heroTitle: 'Xây dựng hệ thống web thực tế, rõ ràng và bền vững.',
    heroBio:
      'Sinh viên năm cuối ngành Công nghệ Thông tin (Tin học Ứng dụng) tại Đại học Tài chính - Ngân hàng Hà Nội. Tôi tập trung phát triển ứng dụng Backend & Full-Stack bằng PHP (MVC), Node.js, MySQL và MongoDB — từ website doanh nghiệp chạy thực tế đến hệ thống quản lý nghiệp vụ SME và sản phẩm tích hợp AI.',
    aboutParagraphs: [
      'Tôi tin một sản phẩm phần mềm tốt không nằm ở những hiệu ứng cầu kỳ, mà ở cấu trúc dữ liệu mạch lạc, luồng nghiệp vụ tin cậy và trải nghiệm gọn gàng cho người dùng cuối. Từ các dự án cá nhân đến website thương mại bàn giao cho doanh nghiệp, tôi luôn ưu tiên mã nguồn dễ bảo trì và triển khai ổn định.',
      'Song song với nền tảng lập trình web (PHP MVC, Node.js RESTful API, JavaScript, MySQL, MongoDB), tôi chú trọng khả năng phân tích bài toán nghiệp vụ, lên kế hoạch chức năng rõ ràng và ứng dụng công nghệ AI để rút ngắn thời gian hiện thực hóa sản phẩm.'
    ],
    quickFacts: [
      { label: 'GPA Tích lũy', value: '3.2 / 4.0', tone: 'amber' },
      { label: 'Nghiên cứu Khoa học', value: 'Giải Ba 2026', tone: 'indigo' },
      { label: 'Dự án triển khai', value: '4 Sản phẩm thực tế', tone: 'blue' },
      { label: 'Dự kiến tốt nghiệp', value: '06 / 2026', tone: 'teal' }
    ]
  },

  security: {
    passwordHash: '8ea1c5b22caba9199af6aee1e72db2a5ad17d354952b3efa053e4607e9ab208e'
  },

  contact: {
    phone: '0398871436',
    phoneDisplay: '0398 871 436',
    zalo: 'https://zalo.me/0398871436',
    email: 'phamanhtuann2003@gmail.com',
    github: 'https://github.com/pham-anh-tuann',
    githubHandle: 'github.com/pham-anh-tuann',
    vlanceNotice:
      'Đang xem ở chế độ hồ sơ vLance — Vui lòng trao đổi công việc và gửi tin nhắn trực tiếp qua nền tảng vLance.'
  },

  education: {
    school: 'Đại học Tài chính - Ngân hàng Hà Nội (FBU)',
    degree: 'Cử nhân Công nghệ Thông tin — Chuyên ngành Tin học Ứng dụng',
    period: '2022 – Dự kiến tốt nghiệp 06/2026',
    gpa: '3.2 / 4.0',
    focus:
      'Nền tảng vững chắc về Kỹ thuật phần mềm, Cơ sở dữ liệu quan hệ & NoSQL, Cấu trúc dữ liệu & Giải thuật (C++), Phát triển Web và Ứng dụng AI.',
    awards: [
      {
        title: 'Giải Ba Nghiên cứu Khoa học cấp Trường',
        year: '2026',
        org: 'Đại học Tài chính - Ngân hàng Hà Nội (FBU)',
        detail:
          'Ghi nhận năng lực nghiên cứu độc lập, phân tích bài toán thực tiễn và xây dựng giải pháp công nghệ có tính ứng dụng.'
      }
    ]
  },

  photos: [
    {
      id: 'photo-portrait',
      src: 'assets/images/avatar-portrait.jpg',
      alt: 'Chân dung Phạm Anh Tuấn — Lập trình viên Full-Stack & Backend tại Hà Nội',
      tag: 'Chân dung',
      caption: 'Chân dung chuyên nghiệp — Phạm Anh Tuấn',
      posX: 50,
      posY: 22
    },
    {
      id: 'photo-reading',
      src: 'assets/images/photo-reading.jpg',
      alt: 'Phạm Anh Tuấn đọc sách và tự học công nghệ trong không gian yên tĩnh',
      tag: 'Tự học',
      caption: 'Đọc sách & tự học công nghệ mỗi ngày',
      posX: 50,
      posY: 34
    },
    {
      id: 'photo-landmark',
      src: 'assets/images/photo-landmark.jpg',
      alt: 'Phạm Anh Tuấn trong chuyến trải nghiệm thực tế',
      tag: 'Hành trình',
      caption: 'Trải nghiệm thực tế & mở rộng góc nhìn',
      posX: 50,
      posY: 62
    }
  ],

  skills: [
    {
      id: 'skill-backend',
      title: 'Backend & APIs',
      subtitle: 'Xây dựng logic nghiệp vụ, kiến trúc MVC và dịch vụ RESTful ổn định.',
      items: ['PHP (MVC)', 'Node.js', 'RESTful API', 'C++']
    },
    {
      id: 'skill-data-fe',
      title: 'Cơ sở dữ liệu & Frontend',
      subtitle: 'Thiết kế lược đồ dữ liệu tối ưu cùng giao diện web gọn gàng, responsive.',
      items: ['MySQL', 'MongoDB', 'HTML5 / CSS3', 'JavaScript']
    }
  ],

  projects: [
    {
      id: 'apt-medtech',
      title: 'APT MEDTECH — Website Doanh Nghiệp & Thiết Bị Y Tế',
      client: 'Công ty TNHH ĐT & TM An Phát Thịnh',
      badge: 'Dự án thương mại · Paid Hosting',
      tone: 'teal',
      categories: ['Thương mại', 'Web / PHP'],
      summary:
        'Website giới thiệu doanh nghiệp và danh mục sản phẩm chính thức cho Công ty TNHH ĐT & TM An Phát Thịnh, triển khai trên hosting trả phí phục vụ vận hành kinh doanh thực tế.',
      highlights: [
        'Giao diện responsive tối ưu trải nghiệm trên cả di động và máy tính',
        'Trình chiếu sản phẩm mượt mà với thư viện Swiper.js',
        'Tích hợp bản đồ Google Maps và nút chuyển đổi Zalo CTA trực tiếp'
      ],
      tech: ['PHP', 'HTML/CSS', 'JavaScript', 'Swiper.js', 'Google Maps', 'Zalo CTA'],
      thumbnail: '',
      links: {
        live: 'https://apthinh.com/',
        video: '',
        appetize: '',
        github: '',
        githubSecondary: '',
        githubSecondaryLabel: ''
      }
    },
    {
      id: 'sme-timekeeping',
      title: 'Hệ Thống Chấm Công Tự Động SME',
      client: 'Giải pháp quản lý nhân sự SME',
      badge: 'Live Demo + Video',
      tone: 'blue',
      categories: ['Web / PHP'],
      summary:
        'Hệ thống quản lý chấm công và báo cáo nhân sự tự động dành cho doanh nghiệp vừa và nhỏ (SME), xây dựng theo kiến trúc PHP MVC và cơ sở dữ liệu MySQL.',
      highlights: [
        'Chống gian lận chấm công bằng IP Whitelisting & xác thực Server-side Timestamp',
        'Tối ưu truy vấn SQL giúp tổng hợp bảng công nhanh và chính xác',
        'Phân quyền rõ ràng giữa quản trị viên và nhân viên'
      ],
      tech: ['PHP (MVC)', 'MySQL', 'JavaScript', 'IP Whitelisting', 'SQL Optimization'],
      thumbnail: '',
      links: {
        live: 'https://timekeeping-system.rf.gd',
        video: 'https://youtu.be/jcacgcHytmI',
        appetize: '',
        github: 'https://github.com/pham-anh-tuann/timekeeping-system',
        githubSecondary: '',
        githubSecondaryLabel: ''
      }
    },
    {
      id: 'mindwell-ai',
      title: 'MindWell – Nền Tảng Sức Khỏe Tinh Thần AI',
      client: 'Mobile App + Node.js Backend + AI',
      badge: 'Android Live + AI',
      tone: 'indigo',
      categories: ['AI / Mobile'],
      summary:
        'Ứng dụng hỗ trợ theo dõi và chăm sóc sức khỏe tinh thần tích hợp AI, kết hợp ứng dụng di động Android (TypeScript) và hệ thống Node.js RESTful API.',
      highlights: [
        'Tích hợp LLM kèm quy trình phát hiện & phản hồi khủng hoảng an toàn (Crisis Protocol)',
        'Kiến trúc tách biệt Client Android (TypeScript) và Backend Node.js RESTful API',
        'Lưu trữ dữ liệu linh hoạt với MongoDB & MySQL, chạy thử trực tiếp trên Appetize'
      ],
      tech: [
        'Node.js',
        'RESTful API',
        'TypeScript (Android)',
        'LLM Crisis Protocol',
        'MongoDB',
        'MySQL'
      ],
      thumbnail: '',
      links: {
        live: '',
        video: 'https://youtu.be/Vh9bP9uMDu8',
        appetize: 'https://appetize.io/embed/b_gz2l6hl4wqmptlh7veup3db2a4?centered=true',
        github: 'https://github.com/pham-anh-tuann/mindwell-server',
        githubLabel: 'GitHub Server',
        githubSecondary: 'https://github.com/pham-anh-tuann/mindwell-app',
        githubSecondaryLabel: 'GitHub App'
      }
    },
    {
      id: 'accessory-shop',
      title: 'AccesSory – Website Thương Mại Điện Tử',
      client: 'E-Commerce Phụ kiện điện thoại',
      badge: 'E-Commerce · Live',
      tone: 'coral',
      categories: ['Web / PHP'],
      summary:
        'Website bán phụ kiện điện thoại trực tuyến hoàn chỉnh từ trải nghiệm mua sắm người dùng đến trang quản trị đơn hàng và sản phẩm.',
      highlights: [
        'Tìm kiếm nhanh, lọc sản phẩm theo danh mục và mức giá',
        'Giỏ hàng trực quan, áp dụng mã giảm giá và quản lý quy trình đặt hàng',
        'Trang quản trị (Admin Panel) quản lý danh mục, sản phẩm và đơn hàng'
      ],
      tech: ['PHP', 'MySQL', 'HTML/CSS', 'JavaScript', 'Admin Panel'],
      thumbnail: '',
      links: {
        live: 'https://accessory-shop.rf.gd',
        video: '',
        appetize: '',
        github: 'https://github.com/nhoa33147-rgb/accessory-shop',
        githubSecondary: '',
        githubSecondaryLabel: ''
      }
    }
  ]
};
