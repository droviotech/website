/* ============================================================
   Drovio 官网 · 语言包 / Copy pack
   ------------------------------------------------------------
   运营人员可直接编辑本文件，无需改动网页文件。

   · order      切换器里语言的排列顺序，第一个是默认语言
   · languages  四种语言，结构完全一致：
                nav / cta / hero / biz / hw / partner / about /
                faq / contact / nf(404) / footer

   规则：
   1. 只改引号里的文字，不要改左边的 key（如 title、sub）。
   2. 引号里若要用同款引号，前面加一个反斜杠：\'
   3. 数组（[ ... ]）里的条目数量要四种语言保持一致。
   4. 改完保存即生效，刷新页面即可看到。
   ============================================================ */

window.DrovioCopy = {
  order: ['th', 'en', 'zh', 'zt'],

  languages: {
    th: {
      label: 'ไทย', short: 'TH', code: 'th',
      nav: { business: 'ธุรกิจ', partner: 'พันธมิตร', about: 'เกี่ยวกับเรา', faq: 'คำถามที่พบบ่อย', contact: 'ติดต่อเรา', menu: 'เมนู', close: 'ปิด' },
      cta: { apply: 'สมัครติดตั้งตู้', order: 'ซื้ออุปกรณ์เสริม' },
      hero: { eyebrow: 'ตู้น้ำดื่ม RO อัจฉริยะ · กรุงเทพฯ', title: 'น้ำดี ทุกวัน', sub: 'ตู้กดน้ำ RO ที่แสดงคุณภาพน้ำจริงบนหน้าจอ จ่ายด้วย PromptPay และดูแลด้วยระบบ IoT ตลอด 24 ชั่วโมง', note: 'แตะ · สแกน · ดื่ม', chipLabel: 'คุณภาพน้ำตอนนี้', chipStatus: 'ดีเยี่ยม' },
      biz: {
        eyebrow: 'ธุรกิจ', title: 'น้ำสะอาดที่พิสูจน์ได้ ในตู้เดียว',
        lead: 'ประเทศไทยมีตู้หยอดเหรียญกว่า 100,000 เครื่อง ส่วนใหญ่ไม่มีแบรนด์ ไม่บอกคุณภาพน้ำ และไม่มีใครดูแล เราสร้างตู้ที่ตอบทั้งสามเรื่องนี้พร้อมกัน',
        pillars: [
          { n: '01', t: 'คุณภาพที่มองเห็นได้', d: 'ค่า TDS และ pH จริงปรากฏบนหน้าจอก่อนคุณจ่ายเงิน ส่งตรวจกับแล็บอิสระทุกไตรมาส', stat: '≤50 ppm', statLabel: 'ค่า TDS ที่เราควบคุม' },
          { n: '02', t: 'จ่ายจบใน 5 วินาที', d: 'สแกน PromptPay จากแอปธนาคารใดก็ได้ จ่ายแล้วน้ำไม่ออก ระบบคืนเงินอัตโนมัติ', stat: '3 บาท', statLabel: 'ต่อลิตร เริ่มต้น' },
          { n: '03', t: 'ดูแลด้วยระบบ IoT', d: 'ทุกเครื่องรายงานสถานะกลับศูนย์ควบคุมตลอดเวลา เราเห็นปัญหาก่อนคุณจะเจอ', stat: '30 นาที', statLabel: 'ตอบสนองเหตุขัดข้อง P1' }
        ],
        bandTitle: 'พร้อมให้บริการ 24 ชั่วโมง ในที่ที่คุณอยู่แล้ว',
        bandNote: 'คอนโด ฟิตเนส โคเวิร์กกิ้งสเปซ และร้านสะดวกซื้อทั่วกรุงเทพฯ'
      },
      hw: {
        eyebrow: 'ฮาร์ดแวร์', title: 'โดรวิโอ ออกแบบมาให้ทำงานทุกวัน',
        sub: 'หน้าจอสัมผัส 7 นิ้ว ระบบกรอง 6 ขั้น ฆ่าเชื้อด้วย UV-C ที่จุดจ่ายน้ำ และเชื่อมต่อ 4G ตลอดเวลา ไส้กรองถอดเปลี่ยนได้โดยไม่ต้องใช้เครื่องมือ',
        specs: [
          { v: '6', l: 'ขั้นการกรอง — ตะกอน คาร์บอน RO โพสต์คาร์บอน แร่ธาตุ' },
          { v: '99.9%', l: 'กำจัดโลหะหนัก แบคทีเรีย และสารตกค้าง' },
          { v: 'ทุกไตรมาส', l: 'ตรวจโดยแล็บอิสระ ผลเปิดเผยผ่านหน้าเครื่อง' }
        ]
      },
      partner: {
        eyebrow: 'พันธมิตร', title: 'ไม่มีค่าเช่า แบ่งรายได้ 15%',
        lead: 'เราติดตั้งและดูแลทั้งหมด คุณเพิ่มบริการให้ลูกบ้าน และรับส่วนแบ่งจากยอดขายจริงทุกเดือน',
        bigs: [{ v: '0', l: 'ค่าเช่าพื้นที่' }, { v: '15%', l: 'ส่วนแบ่งรายได้' }],
        points: [
          'เราติดตั้ง เปลี่ยนไส้กรอง ทำความสะอาด และซ่อมบำรุงทั้งหมด',
          'รายงานยอดจ่ายน้ำและรายได้ทุกเดือน ตรวจสอบย้อนหลังได้',
          'ทีมบริการเข้าถึงหน้างานได้ภายในวันเดียว'
        ],
        venues: ['คอนโดมิเนียม', 'ฟิตเนส', 'โคเวิร์กกิ้งสเปซ', 'ออฟฟิศและโรงงาน', 'ร้านสะดวกซื้อ']
      },
      about: {
        eyebrow: 'เกี่ยวกับเรา', title: 'เราอยากให้น้ำดื่มที่ดีเป็นเรื่องปกติ',
        p1: 'คนไทยเกือบ 90% ไม่ดื่มน้ำประปา แต่ทางเลือกที่มีอยู่ยังไม่ดีพอ — น้ำขวดแพงและทิ้งขยะพลาสติก ถัง 20 ลิตรส่งไม่ตรงเวลา ส่วนตู้หยอดเหรียญก็ไม่มีใครบอกได้ว่าน้ำข้างในเป็นอย่างไร',
        p2: 'เราเริ่มจากสุขุมวิท กรุงเทพฯ ด้วยเครื่องชุดแรก ทุกเครื่องเชื่อมต่อกับศูนย์ควบคุมเดียวกัน ทีมบริการเข้าถึงได้ภายในวันเดียว และผลตรวจคุณภาพน้ำเปิดเผยต่อสาธารณะ',
        quote: 'น้ำดี ทุกวัน'
      },
      faq: {
        title: 'คำถามที่พบบ่อย',
        items: [
          { q: 'น้ำของ Drovio สะอาดแค่ไหน', a: 'เราควบคุมค่า TDS ไว้ที่ 50 ppm หรือต่ำกว่า ซึ่งเข้มกว่ามาตรฐานน้ำดื่มของไทย (500 ppm) ประมาณ 10 เท่า ค่าที่วัดได้จริงแสดงบนหน้าจอทุกครั้งก่อนกด และเราส่งตรวจกับแล็บอิสระทุกไตรมาส' },
          { q: 'จ่ายเงินอย่างไร', a: 'สแกน QR PromptPay จากแอปธนาคารใดก็ได้ ใช้เวลาประมาณ 5 วินาที รองรับ WeChat Pay, AliPay และ UnionPay ด้วย หากจ่ายแล้วน้ำไม่ออก ระบบจะคืนเงินอัตโนมัติ' },
          { q: 'ต้องนำภาชนะมาเองไหม', a: 'ใช่ นำขวดหรือถังของคุณมาได้เลย รองรับตั้งแต่ 500 มิลลิลิตรถึง 20 ลิตร วิธีนี้ทำให้ราคาถูกลงและลดขยะพลาสติกไปพร้อมกัน' },
          { q: 'อาคารของฉันติดตั้งได้ไหม', a: 'ได้ หากมีจุดต่อน้ำประปาและปลั๊กไฟ ใช้พื้นที่ประมาณ 0.6 ตารางเมตร ทีมงานจะเข้าสำรวจหน้างานภายใน 3 วันทำการหลังได้รับข้อมูลของคุณ' }
        ]
      },
      contact: {
        eyebrow: 'ติดต่อเรา', title: 'สนใจติดตั้งตู้ที่อาคารของคุณ', sub: 'กรอกข้อมูลสั้น ๆ ทีมงานจะติดต่อกลับภายใน 1 วันทำการ',
        info: { emailL: 'อีเมล', phoneL: 'โทรศัพท์', lineL: 'LINE' },
        form: { name: 'ชื่อ-นามสกุล', org: 'ชื่ออาคารหรือบริษัท', type: 'ประเภทพื้นที่', phone: 'เบอร์โทรศัพท์', email: 'อีเมล', submit: 'ส่งข้อมูล', privacy: 'เราใช้ข้อมูลนี้เพื่อติดต่อกลับเท่านั้น', types: ['คอนโดมิเนียม / อพาร์ตเมนต์', 'ฟิตเนส', 'โคเวิร์กกิ้งสเปซ', 'ออฟฟิศ / โรงงาน', 'ร้านสะดวกซื้อ', 'อื่น ๆ'] },
        addr: { orgL: 'บริษัท', addrL: 'ที่ตั้ง', regL: 'เลขทะเบียน', org: 'บริษัท โดรวิโอ เทคโนโลยี จำกัด', addr: '214/65 หมู่ที่ 6 ตำบลทุ่งสุขลา อำเภอศรีราชา จังหวัดชลบุรี 20230', reg: '0205569021904' },
        successTitle: 'ได้รับข้อมูลแล้ว', successBody: 'ขอบคุณครับ ทีมงานจะติดต่อกลับภายใน 1 วันทำการ', again: 'ส่งอีกครั้ง'
      },
      nf: {
        eyebrow: 'ERROR 404', title: 'ไม่พบหน้านี้',
        sub: 'ลิงก์อาจถูกเปลี่ยนหรือหมดอายุแล้ว กลับไปหน้าแรก หรือเลือกหัวข้อด้านล่างได้เลย',
        home: 'กลับหน้าแรก', quick: 'คุณอาจกำลังหา', help: 'ยังหาไม่เจอ ติดต่อทีมงานได้ตลอด'
      },
      footer: { tag: 'ตู้น้ำดื่ม RO อัจฉริยะสำหรับเมืองไทย', colNav: 'เมนู', colLang: 'ภาษา', rights: '© 2026 DROVIO TECHNOLOGY CO., LTD.', note: 'ศรีราชา ชลบุรี ประเทศไทย', legal: 'บริษัท โดรวิโอ เทคโนโลยี จำกัด · 214/65 หมู่ที่ 6 ตำบลทุ่งสุขลา อำเภอศรีราชา จังหวัดชลบุรี 20230 · เลขทะเบียนนิติบุคคล 0205569021904' }
    },

    en: {
      label: 'English', short: 'EN', code: 'en',
      nav: { business: 'Business', partner: 'Partners', about: 'About', faq: 'FAQ', contact: 'Contact', menu: 'Menu', close: 'Close' },
      cta: { apply: 'Host a kiosk', order: 'Buy accessories' },
      hero: { eyebrow: 'Smart RO water kiosks · Bangkok', title: 'Good water, every day', sub: 'An RO water kiosk that shows its real water quality on screen, takes PromptPay, and is monitored around the clock over IoT.', note: 'Tap · Scan · Drink', chipLabel: 'Live water quality', chipStatus: 'Excellent' },
      biz: {
        eyebrow: 'Business', title: 'Clean water you can verify, in one kiosk',
        lead: 'Thailand runs on more than 100,000 coin-op water machines. Most carry no brand, publish no quality data, and see no regular service. We built a kiosk that answers all three at once.',
        pillars: [
          { n: '01', t: 'Quality you can see', d: 'Real TDS and pH appear on screen before you pay, and an independent lab samples every kiosk each quarter.', stat: '≤50 ppm', statLabel: 'our internal TDS limit' },
          { n: '02', t: 'Paid in five seconds', d: 'Scan PromptPay from any Thai banking app. If you pay and no water comes out, the refund is automatic.', stat: 'THB 3', statLabel: 'per litre, starting' },
          { n: '03', t: 'Run over IoT', d: 'Every kiosk reports its own health to one control centre. We usually see a problem before a customer does.', stat: '30 min', statLabel: 'response to a P1 fault' }
        ],
        bandTitle: 'Open all night, where you already are',
        bandNote: 'Condominiums, gyms, coworking spaces and convenience stores across Bangkok.'
      },
      hw: {
        eyebrow: 'Hardware', title: 'Drovio, built to run every day',
        sub: 'A 7-inch touch panel, five-stage filtration, UV-C sterilisation at the tap and an always-on 4G link. Cartridges swap by hand, with no tools.',
        specs: [
          { v: '6', l: 'filtration stages — sediment, carbon, RO, post-carbon, minerals' },
          { v: '99.9%', l: 'of heavy metals, bacteria and chemical residue removed' },
          { v: 'Quarterly', l: 'independent lab testing, published on the kiosk' }
        ]
      },
      partner: {
        eyebrow: 'Partners', title: 'No rent. A 15% share of revenue.',
        lead: 'We install and maintain everything. You add a service your residents want and take a share of what the kiosk actually sells.',
        bigs: [{ v: '0', l: 'rent, ever' }, { v: '15%', l: 'share of revenue' }],
        points: [
          'Installation, filter swaps, cleaning and repairs are all ours.',
          'Volume dispensed and revenue reported monthly, auditable any time.',
          'A service technician can reach the site the same day.'
        ],
        venues: ['Condominiums', 'Gyms', 'Coworking spaces', 'Offices & factories', 'Convenience stores']
      },
      about: {
        eyebrow: 'About', title: 'We want good drinking water to be ordinary',
        p1: 'Nearly 90% of Thai households avoid tap water, and the alternatives all fall short — bottled water is expensive and leaves plastic behind, 20-litre delivery misses its window, and a coin-op machine cannot tell you what is inside it.',
        p2: 'We are starting on Sukhumvit in Bangkok with our first units. Every kiosk reports to the same control centre, a technician can reach it the same day, and lab results are public.',
        quote: 'Good water, every day'
      },
      faq: {
        title: 'Frequently asked',
        items: [
          { q: 'How clean is Drovio water?', a: 'We hold TDS at 50 ppm or below — roughly ten times stricter than the Thai drinking-water standard of 500 ppm. The live reading appears on screen before every pour, and an independent lab samples each kiosk quarterly.' },
          { q: 'How do I pay?', a: 'Scan the PromptPay QR from any Thai banking app; it clears in about five seconds. WeChat Pay, AliPay and UnionPay work too. If you pay and no water comes out, the refund is automatic.' },
          { q: 'Do I bring my own container?', a: 'Yes. Bring any bottle or jug from 500 ml up to 20 litres. That is what keeps the price low and the plastic out of the bin.' },
          { q: 'Can my building host one?', a: 'If you have a mains water point and a power socket, yes. A kiosk needs about 0.6 m². We survey the site within three working days of hearing from you.' }
        ]
      },
      contact: {
        eyebrow: 'Contact', title: 'Want a kiosk in your building?', sub: 'Send us a few details and we will reply within one working day.',
        info: { emailL: 'Email', phoneL: 'Phone', lineL: 'LINE' },
        form: { name: 'Full name', org: 'Building or company', type: 'Type of space', phone: 'Phone', email: 'Email', submit: 'Send enquiry', privacy: 'We use these details only to get back to you.', types: ['Condominium / apartment', 'Gym', 'Coworking space', 'Office / factory', 'Convenience store', 'Other'] },
        addr: { orgL: 'Company', addrL: 'Address', regL: 'Reg. no.', org: 'DROVIO TECHNOLOGY CO., LTD.', addr: '214/65 Moo 6, Thung Sukhla, Si Racha, Chonburi 20230, Thailand', reg: '0205569021904' },
        successTitle: 'Got it', successBody: 'Thank you. Our team will get back to you within one working day.', again: 'Send another'
      },
      nf: {
        eyebrow: 'ERROR 404', title: 'Page not found',
        sub: 'The link may have changed or expired. Head back to the homepage, or pick a section below.',
        home: 'Back to homepage', quick: 'Maybe you were looking for', help: 'Still stuck? Our team can help.'
      },
      footer: { tag: 'Smart RO water kiosks for Thailand.', colNav: 'Menu', colLang: 'Language', rights: '© 2026 DROVIO TECHNOLOGY CO., LTD. All rights reserved.', note: 'Si Racha, Chonburi, Thailand', legal: 'DROVIO TECHNOLOGY CO., LTD. · 214/65 Moo 6, Thung Sukhla Subdistrict, Si Racha District, Chonburi Province 20230 · Reg. no. 0205569021904' }
    },

    zh: {
      label: '简体中文', short: '简', code: 'zh-Hans',
      nav: { business: '商业', partner: '场地合作', about: '关于我们', faq: '常见问题', contact: '联系我们', menu: '菜单', close: '关闭' },
      cta: { apply: '申请安装', order: '购买配件' },
      hero: { eyebrow: '智能净水终端 · 曼谷', title: '好水，每一天', sub: '屏幕上实时显示自身水质的 RO 净水终端，支持扫码支付，IoT 系统 24 小时在线监控。', note: '轻触 · 扫码 · 取水', chipLabel: '当前水质', chipStatus: '优秀' },
      biz: {
        eyebrow: '商业', title: '一台机器，把水质说清楚',
        lead: '泰国有超过 10 万台投币净水机，绝大多数没有品牌、不公示水质、也长期缺乏维护。我们做的这台机器，同时回答了这三件事。',
        pillars: [
          { n: '01', t: '水质看得见', d: '付款之前，屏幕上就显示 TDS 与 pH 实测值；每季度由独立实验室取样检测。', stat: '≤50 ppm', statLabel: '内控 TDS 上限' },
          { n: '02', t: '5 秒完成付款', d: '轻松扫码付；若付款后未出水，系统自动退款。', stat: '3 铢', statLabel: '每升起步价' },
          { n: '03', t: 'IoT 远程运维', d: '每台机器实时回传状态到同一个控制中心，问题通常在用户遇到之前就被发现。', stat: '30 分钟', statLabel: 'P1 级故障响应' }
        ],
        bandTitle: '24 小时在线，就在你楼下',
        bandNote: '曼谷的公寓、健身房、共享办公与便利店。'
      },
      hw: {
        eyebrow: '硬件', title: 'Drovio，为每天运转而设计',
        sub: '32 英寸触摸屏、6 级过滤、出水口 UV-C 杀菌，以及始终在线的 4G 连接。滤芯徒手可换，无需工具。',
        specs: [
          { v: '6', l: '级过滤 —— 沉淀、活性炭、RO 膜、后置炭、矿化' },
          { v: '99.9%', l: '重金属、细菌与化学残留去除率' },
          { v: '每季度', l: '第三方实验室检测，结果在机器上公示' }
        ]
      },
      partner: {
        eyebrow: '场地合作', title: '零租金进场，15% 收入分成',
        lead: '安装与运维全部由我们承担。你为住户多一项服务，并按机器实际销售额每月分成。',
        bigs: [{ v: '0', l: '场地租金' }, { v: '15%', l: '收入分成' }],
        points: [
          '安装、换芯、清洁、维修全部由 Drovio 团队完成。',
          '出水量与收入逐月出具报表，可随时核对。',
          '服务人员可当日到达现场。'
        ],
        venues: ['公寓 / 公寓楼', '健身房', '共享办公', '写字楼与厂区', '便利店']
      },
      about: {
        eyebrow: '关于我们', title: '让一杯好水成为日常',
        p1: '近 90% 的泰国家庭不喝自来水，但现有选择都不够好——瓶装水贵且留下塑料垃圾，20 升桶装配送不准时，而投币机没人说得清里面的水到底怎么样。',
        p2: '我们从曼谷素坤逸的第一批机器开始。所有设备接入同一个控制中心，服务人员可当日到场，检测报告对外公开。',
        quote: '好水，每一天'
      },
      faq: {
        title: '常见问题',
        items: [
          { q: 'Drovio 的水到底有多干净？', a: '我们把 TDS 控制在 50 ppm 以内，比泰国饮用水标准（500 ppm）严约 10 倍。每次取水前屏幕都会显示实测值，同时每季度由独立实验室对每台机器取样检测。' },
          { q: '怎么付款？', a: '用任意泰国银行 App 扫 PromptPay 动态二维码，约 5 秒完成；同时支持微信支付、支付宝和银联。若已付款但未出水，系统自动退款。' },
          { q: '需要自己带容器吗？', a: '需要。任意 500 毫升到 20 升的瓶子或水桶都可以。这正是价格能压下来、塑料垃圾能减下去的原因。' },
          { q: '我的楼可以装吗？', a: '只要有自来水接口和电源插座就可以，占地约 0.6 平方米。收到你的信息后，我们会在 3 个工作日内上门勘察。' }
        ]
      },
      contact: {
        eyebrow: '联系我们', title: '想在你的物业里装一台？', sub: '留下几项基本信息，我们会在 1 个工作日内回复。',
        info: { emailL: '邮箱', phoneL: '电话', lineL: 'LINE' },
        form: { name: '姓名', org: '楼盘或公司名称', type: '场地类型', phone: '电话', email: '邮箱', submit: '提交', privacy: '这些信息仅用于与你联系。', types: ['公寓 / 住宅楼', '健身房', '共享办公', '写字楼 / 厂区', '便利店', '其他'] },
        addr: { orgL: '公司主体', addrL: '注册地址', regL: '企业登记号', org: 'DROVIO TECHNOLOGY CO., LTD.', addr: '214/65 Moo 6, Thung Sukhla, Si Racha, Chonburi 20230, Thailand', reg: '0205569021904' },
        successTitle: '已收到', successBody: '谢谢，我们的团队会在 1 个工作日内联系你。', again: '再提交一次'
      },
      nf: {
        eyebrow: 'ERROR 404', title: '找不到这个页面',
        sub: '链接可能已更改或失效。回到首页，或者从下面挑一个板块。',
        home: '返回首页', quick: '你可能在找', help: '还是没找到？直接联系我们。'
      },
      footer: { tag: '好水，每一天。', colNav: '导航', colLang: '语言', rights: '© 2026 DROVIO TECHNOLOGY CO., LTD.', note: '泰国 · 春武里府是拉差', legal: 'DROVIO TECHNOLOGY CO., LTD.（บริษัท โดรวิโอ เทคโนโลยี จำกัด）· 214/65 Moo 6, Thung Sukhla, Si Racha, Chonburi 20230 · 企业登记号 0205569021904' }
    },

    zt: {
      label: '繁體中文', short: '繁', code: 'zh-Hant',
      nav: { business: '商業', partner: '場地合作', about: '關於我們', faq: '常見問題', contact: '聯絡我們', menu: '選單', close: '關閉' },
      cta: { apply: '申請安裝', order: '購買配件' },
      hero: { eyebrow: '智慧淨水終端 · 曼谷', title: '好水，每一天', sub: '螢幕上即時顯示自身水質的 RO 淨水終端，支援掃碼付款，IoT 系統 24 小時在線監控。', note: '輕觸 · 掃碼 · 取水', chipLabel: '目前水質', chipStatus: '優異' },
      biz: {
        eyebrow: '商業', title: '一台機器，把水質說清楚',
        lead: '泰國有超過 10 萬台投幣淨水機，絕大多數沒有品牌、不公開水質、也長期缺乏維護。我們做的這台機器，同時回答了這三件事。',
        pillars: [
          { n: '01', t: '水質看得見', d: '付款之前，螢幕上就顯示 TDS 與 pH 實測值；每季由獨立實驗室取樣檢測。', stat: '≤50 ppm', statLabel: '內控 TDS 上限' },
          { n: '02', t: '5 秒完成付款', d: '輕鬆掃碼付；若付款後未出水，系統自動退款。', stat: '3 銖', statLabel: '每公升起始價' },
          { n: '03', t: 'IoT 遠端維運', d: '每台機器即時回傳狀態到同一個控制中心，問題通常在使用者遇到之前就被發現。', stat: '30 分鐘', statLabel: 'P1 級故障回應' }
        ],
        bandTitle: '24 小時營業，就在你的樓下',
        bandNote: '曼谷的公寓、健身房、共享辦公與便利商店。'
      },
      hw: {
        eyebrow: '硬體', title: 'Drovio，為每天運轉而設計',
        sub: '7 吋觸控螢幕、6 級過濾、出水口 UV-C 殺菌，以及始終在線的 4G 連線。濾芯徒手可換，無須工具。',
        specs: [
          { v: '6', l: '級過濾 —— 沉澱、活性碳、RO 膜、後置碳、礦化' },
          { v: '99.9%', l: '重金屬、細菌與化學殘留去除率' },
          { v: '每季', l: '第三方實驗室檢測，結果於機器上公布' }
        ]
      },
      partner: {
        eyebrow: '場地合作', title: '零租金進場，15% 收入分潤',
        lead: '安裝與維運全部由我們負責。你為住戶多一項服務，並依機器實際銷售額每月分潤。',
        bigs: [{ v: '0', l: '場地租金' }, { v: '15%', l: '收入分潤' }],
        points: [
          '安裝、換芯、清潔、維修全部由 Drovio 團隊完成。',
          '出水量與收入逐月出具報表，隨時可核對。',
          '服務人員可當日抵達現場。'
        ],
        venues: ['公寓 / 住宅大樓', '健身房', '共享辦公', '辦公大樓與廠區', '便利商店']
      },
      about: {
        eyebrow: '關於我們', title: '讓一杯好水成為日常',
        p1: '近 90% 的泰國家庭不喝自來水，但現有選擇都不夠好——瓶裝水貴又留下塑膠垃圾，20 公升桶裝配送不準時，而投幣機沒人說得清裡面的水到底如何。',
        p2: '我們從曼谷素坤逸的第一批機器開始。所有設備接入同一個控制中心，服務人員可當日到場，檢測報告對外公開。',
        quote: '好水，每一天'
      },
      faq: {
        title: '常見問題',
        items: [
          { q: 'Drovio 的水到底有多乾淨？', a: '我們把 TDS 控制在 50 ppm 以內，比泰國飲用水標準（500 ppm）嚴約 10 倍。每次取水前螢幕都會顯示實測值，同時每季由獨立實驗室對每台機器取樣檢測。' },
          { q: '怎麼付款？', a: '用任一泰國銀行 App 掃 PromptPay 動態 QR Code，約 5 秒完成；同時支援微信支付、支付寶與銀聯。若已付款但未出水，系統自動退款。' },
          { q: '需要自備容器嗎？', a: '需要。任何 500 毫升到 20 公升的瓶子或水桶都可以。這正是價格能壓下來、塑膠垃圾能減下去的原因。' },
          { q: '我的大樓可以裝嗎？', a: '只要有自來水接口與電源插座就可以，佔地約 0.6 平方公尺。收到你的資訊後，我們會在 3 個工作天內到場勘查。' }
        ]
      },
      contact: {
        eyebrow: '聯絡我們', title: '想在你的物業裝一台？', sub: '留下幾項基本資訊，我們會在 1 個工作天內回覆。',
        info: { emailL: '電子郵件', phoneL: '電話', lineL: 'LINE' },
        form: { name: '姓名', org: '大樓或公司名稱', type: '場地類型', phone: '電話', email: '電子郵件', submit: '送出', privacy: '這些資訊僅用於與你聯絡。', types: ['公寓 / 住宅大樓', '健身房', '共享辦公', '辦公大樓 / 廠區', '便利商店', '其他'] },
        addr: { orgL: '公司主體', addrL: '註冊地址', regL: '企業登記號', org: 'DROVIO TECHNOLOGY CO., LTD.', addr: '214/65 Moo 6, Thung Sukhla, Si Racha, Chonburi 20230, Thailand', reg: '0205569021904' },
        successTitle: '已收到', successBody: '謝謝，我們的團隊會在 1 個工作天內與你聯絡。', again: '再送出一次'
      },
      nf: {
        eyebrow: 'ERROR 404', title: '找不到這個頁面',
        sub: '連結可能已變更或失效。回到首頁，或者從下面挑一個版塊。',
        home: '返回首頁', quick: '你可能在找', help: '還是沒找到？直接聯絡我們。'
      },
      footer: { tag: '好水，每一天。', colNav: '導覽', colLang: '語言', rights: '© 2026 DROVIO TECHNOLOGY CO., LTD. 保留一切權利。', note: '泰國 · 春武里府是拉差', legal: 'DROVIO TECHNOLOGY CO., LTD.（บริษัท โดรวิโอ เทคโนโลยี จำกัด）· 214/65 Moo 6, Thung Sukhla, Si Racha, Chonburi 20230 · 企業登記號 0205569021904' }
    }
  }
};
