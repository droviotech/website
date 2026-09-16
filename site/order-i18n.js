/* ============================================================
   Drovio 商品订单页 · 语言包 / Order page copy pack
   ------------------------------------------------------------
   运营人员可直接编辑本文件，无需改动网页文件。

   · order      语言排列顺序，第一个是默认语言
   · languages  三种语言（zh / en / th），结构完全一致

   规则：
   1. 只改引号里的文字，不要改左边的 key（如 title、sub）。
   2. 数组（[ ... ]）里的条目数量必须三种语言保持一致，
      且顺序要与页面里的选项顺序一致（配送方式、支付方式）。
   3. 商品价格、运费、税率不在本文件里，在页面文件的 CATALOG / SHIP 中。
   4. merchant 为公司主体信息（登记名称、地址、税号、联系方式），
      如工商登记变更请同步更新三种语言。
   ============================================================ */

window.DrovioOrderCopy = {
  order: ['th', 'en', 'zh'],

  languages: {
    /* ---------------------------------------------------- 中文 */
    zh: {
      label: '简体中文', short: 'ZH', code: 'zh-Hans',
      ui: {
        back: '返回官网',
        eyebrow: '结算',
        title: '购买配件',
        sub: 'Drovio 原厂滤芯与配件 · 泰国境内配送',
        secure: 'TLS 加密传输',
        banner: { title: 'Drovio 原厂滤芯与配件', note: '仅适用于 Drovio RO 智能水站，原厂正品，附质保卡' },
        sec: { items: '订单商品', addons: '加购配件', delivery: '收货信息', shipping: '配送方式', payment: '支付方式', summary: '订单摘要' },
        itemsNote: '价格为泰铢（THB），已含 7% 增值税（VAT）。',
        sku: '货号', unit: '单价', qty: '数量', remove: '移除', add: '加入订单', added: '已加入',
        form: {
          name: '收件人姓名', phone: '手机号码', email: '电子邮箱',
          addr: '详细地址（门牌号、街道、小区）', city: '府 / 城市', zip: '邮政编码',
          note: '备注（选填）',
          invoice: '需要开具全额抵扣税发票（Full Tax Invoice）',
          company: '公司抬头', taxid: '纳税人识别号 / Tax ID'
        },
        ship: [
          { t: '标准配送', d: '曼谷 2–4 个工作日，外府 3–6 个工作日' },
          { t: '次日达（限曼谷）', d: '15:00 前下单，次个工作日送达' },
          { t: '到店自提', d: '是拉差门店（春武里府），工作日 09:00–18:00' }
        ],
        pay: [
          { t: 'PromptPay QR', d: '任意泰国银行 App 扫码，5 秒内完成' },
          { t: 'LINE Pay', d: '在 LINE 内一键授权付款，无需切换 App' },
          { t: '信用卡 / 借记卡', d: 'Visa · Mastercard · JCB，支持 3-D Secure' },
          { t: 'TrueMoney Wallet', d: '钱包余额直接扣款' },
          { t: 'WeChat Pay / Alipay', d: '按当日汇率折算为泰铢结算' },
          { t: '银行转账', d: '下单后 24 小时内完成转账并上传凭证' }
        ],
        payNote: '所有交易以泰铢（THB）结算。银行账单上的商户名称显示为 DROVIO TECHNOLOGY CO., LTD.（Chonburi, TH）。',
        sum: { subtotal: '商品小计', shipping: '配送费', vat: '其中 VAT 7%（已含）', total: '应付金额', free: '免费', items: '件商品' },
        agree: { pre: '我已阅读并同意', refund: '《退款政策》', and: '与', terms: '《服务条款》' },
        submit: '购买配件',
        needAgree: '请先勾选同意《退款政策》与《服务条款》。',
        refund: {
          label: '退款政策',
          line: '未开封商品自签收起 7 天内可退；质量问题 30 天内包退换；退款原路返回。',
          link: '查看完整《退款政策》'
        },
        trust: ['原路退款', '7 天无理由退货（未开封）', '30 天质量保障']
      },
      success: {
        title: '订单已提交',
        body: '我们已收到你的订单。付款确认后，将在 1 个工作日内安排发货，物流单号会通过短信与邮件发送给你。',
        orderNo: '订单号', amount: '应付金额', method: '支付方式', ship: '配送方式',
        refundNote: '如需取消或退款，请依据《退款政策》联系我们。',
        back: '返回官网', print: '打印订单'
      },
      policy: {
        refund: {
          title: '退款政策',
          updated: '最近更新：2026 年 8 月 1 日',
          intro: '本政策适用于你在 Drovio 官方渠道购买的滤芯、配件及相关商品。本政策与泰国《消费者保护法》及电子商务相关规定一并适用，不影响你依法享有的权利。',
          sections: [
            { h: '1. 适用范围', b: '本政策适用于 DROVIO TECHNOLOGY CO., LTD.（以下称"我们"）通过官方网站销售并配送至泰国境内的实体商品。设备租赁、场地合作等服务类合同另行约定。' },
            { h: '2. 七天无理由退货', b: '商品签收之日起 7 个自然日内，若外包装完好、未拆封、未使用、配件与赠品齐全，你可申请无理由退货。退回运费由买方承担，商品金额全额退还。' },
            { h: '3. 质量问题退换（30 天）', b: '签收之日起 30 个自然日内，若商品存在制造缺陷、发错货或运输破损，我们承担往返运费，并按你的选择免费换货或全额退款。请在发现问题后尽快提供订单号与照片。' },
            { h: '4. 不适用退货的情形', b: '出于卫生与饮用安全考虑，已拆封或已安装的滤芯、滤膜、UV 灯管不接受无理由退货（质量问题除外）；因不当安装、改装、外力损坏或超出保质期造成的问题亦不在退款范围内。' },
            { h: '5. 退款方式与到账时间', b: '退款一律原路退回至你的原付款账户，不支持更换收款账户。PromptPay、TrueMoney 与银行转账通常 3–7 个工作日到账；信用卡 / 借记卡通常 7–14 个工作日到账，具体以发卡行处理时间为准。已产生的实际配送费不予退还。' },
            { h: '6. 订单取消', b: '订单发货前，你可随时申请取消并获得 100% 全额退款。订单发出后取消，将按第 2 条作为退货处理。' },
            { h: '7. 如何申请退款', b: '请发送邮件至 contact@drovio.ai，或通过 LINE @069zyidr 联系客服，并提供订单号、商品照片与问题说明。我们将在 1 个工作日内响应，并在 3 个工作日内给出处理结论。' }
          ]
        },
        terms: {
          title: '服务条款',
          updated: '最近更新：2026 年 8 月 1 日',
          intro: '在本站下单即表示你已阅读并接受以下条款。',
          sections: [
            { h: '1. 服务提供方', b: '本站由 DROVIO TECHNOLOGY CO., LTD.（注册于泰国）运营，为商品销售方与开票方。' },
            { h: '2. 订单与价格', b: '页面显示价格均为泰铢并已含 7% 增值税。订单在我们发出确认邮件后成立；若出现明显定价错误或库存不足，我们有权取消订单并全额退款。' },
            { h: '3. 配送与风险转移', b: '我们仅配送至泰国境内地址。商品交付至你指定地址并签收后，毁损风险转移至买方。地址填写错误导致的二次配送费用由买方承担。' },
            { h: '4. 质保与责任限制', b: '滤芯类商品自签收起提供 30 天质量保证，硬件配件提供 12 个月有限质保。我们的赔偿责任以该笔订单实付金额为上限。本条款适用泰国法律。' }
          ]
        },
        privacy: {
          title: '隐私政策',
          updated: '最近更新：2026 年 8 月 1 日',
          intro: '我们依据泰国《个人数据保护法》（PDPA）处理你的个人信息。',
          sections: [
            { h: '1. 收集的信息', b: '姓名、手机号码、电子邮箱、配送地址，以及开票所需的公司名称与税号。我们不存储你的完整银行卡号。' },
            { h: '2. 使用目的', b: '仅用于处理订单、安排配送、开具税务发票、售后与退款服务，以及履行法定的账簿与税务留存义务。' },
            { h: '3. 第三方共享', b: '为完成交易，我们会将必要信息提供给支付服务商与物流承运商。除法律要求外，我们不向其他第三方出售或出租你的信息。' },
            { h: '4. 你的权利', b: '你可随时要求查阅、更正或删除你的个人数据。请联系 contact@drovio.ai，我们将在 30 天内答复。' }
          ]
        }
      },
      footer: {
        links: { refund: '退款政策', terms: '服务条款', privacy: '隐私政策' },
        merchant: {
          label: '商户主体信息',
          name: 'DROVIO TECHNOLOGY CO., LTD.（บริษัท โดรวิโอ เทคโนโลยี จำกัด）',
          addrL: '注册地址', addr: '214/65 Moo 6, Thung Sukhla Subdistrict, Si Racha District, Chonburi Province 20230, Thailand',
          taxL: '纳税人识别号', tax: '0205569021904',
          mailL: '客服邮箱', mail: 'contact@drovio.ai',
          lineL: 'LINE', line: '@069zyidr',
          telL: '客服电话', tel: '+66 0984382766（周一至周六 09:00–18:00 ICT）'
        },
        rights: '© 2026 DROVIO TECHNOLOGY CO., LTD. 保留所有权利。'
      },
      modal: { close: '关闭' }
    },

    /* ---------------------------------------------------- English */
    en: {
      label: 'English', short: 'EN', code: 'en',
      ui: {
        back: 'Back to site',
        eyebrow: 'Checkout',
        title: 'Buy accessories',
        sub: 'Genuine Drovio filters and accessories · Delivered across Thailand',
        secure: 'Encrypted with TLS',
        banner: { title: 'Genuine Drovio filters and accessories', note: 'For Drovio RO smart kiosks only. Original parts, warranty card included.' },
        sec: { items: 'Order items', addons: 'Add accessories', delivery: 'Delivery details', shipping: 'Shipping method', payment: 'Payment method', summary: 'Order summary' },
        itemsNote: 'Prices are in Thai baht (THB) and include 7% VAT.',
        sku: 'SKU', unit: 'Unit price', qty: 'Qty', remove: 'Remove', add: 'Add to order', added: 'Added',
        form: {
          name: 'Recipient name', phone: 'Mobile number', email: 'Email address',
          addr: 'Street address, building, unit', city: 'Province / city', zip: 'Postal code',
          note: 'Delivery note (optional)',
          invoice: 'I need a full tax invoice',
          company: 'Company name', taxid: 'Tax ID'
        },
        ship: [
          { t: 'Standard delivery', d: '2–4 business days in Bangkok, 3–6 upcountry' },
          { t: 'Next-day (Bangkok)', d: 'Order before 15:00, arrives next business day' },
          { t: 'Store pickup', d: 'Si Racha branch, Chonburi, weekdays 09:00–18:00' }
        ],
        pay: [
          { t: 'PromptPay QR', d: 'Scan with any Thai banking app. Takes 5 seconds.' },
          { t: 'LINE Pay', d: 'Approve inside LINE. No app switching.' },
          { t: 'Credit / debit card', d: 'Visa · Mastercard · JCB, with 3-D Secure' },
          { t: 'TrueMoney Wallet', d: 'Charged to your wallet balance' },
          { t: 'WeChat Pay / Alipay', d: 'Converted to THB at the daily rate' },
          { t: 'Bank transfer', d: 'Transfer and upload the slip within 24 hours' }
        ],
        payNote: 'All transactions settle in Thai baht (THB). Your statement shows DROVIO TECHNOLOGY CO., LTD. (Chonburi, TH).',
        sum: { subtotal: 'Subtotal', shipping: 'Shipping', vat: 'Included VAT 7%', total: 'Total due', free: 'Free', items: 'items' },
        agree: { pre: 'I have read and agree to the', refund: 'Refund Policy', and: 'and', terms: 'Terms of Service' },
        submit: 'Buy accessories',
        needAgree: 'Please accept the Refund Policy and Terms of Service first.',
        refund: {
          label: 'Refund Policy',
          line: 'Unopened items can be returned within 7 days of delivery. Faulty items within 30 days. Refunds go back to the original payment method.',
          link: 'Read the full Refund Policy'
        },
        trust: ['Refund to original method', '7-day return, unopened', '30-day quality guarantee']
      },
      success: {
        title: 'Order received',
        body: 'Thank you. Once payment is confirmed we ship within one business day, and the tracking number is sent to you by SMS and email.',
        orderNo: 'Order number', amount: 'Total due', method: 'Payment method', ship: 'Shipping method',
        refundNote: 'To cancel or request a refund, contact us under the Refund Policy.',
        back: 'Back to site', print: 'Print order'
      },
      policy: {
        refund: {
          title: 'Refund Policy',
          updated: 'Last updated: 1 August 2026',
          intro: 'This policy covers filters, accessories and related goods bought through official Drovio channels. It applies alongside the Thai Consumer Protection Act and does not limit your statutory rights.',
          sections: [
            { h: '1. Scope', b: 'This policy applies to physical goods sold by DROVIO TECHNOLOGY CO., LTD. ("we") through this website and delivered within Thailand. Equipment leasing and venue partnership services are governed by their own agreements.' },
            { h: '2. 7-day return, no reason needed', b: 'Within 7 calendar days of delivery you may return goods that are unopened, unused and complete with packaging and accessories. Return shipping is paid by the buyer. The full item value is refunded.' },
            { h: '3. Faulty or incorrect goods (30 days)', b: 'Within 30 calendar days of delivery, if an item is defective, incorrect or damaged in transit, we cover shipping both ways and either replace it or refund it in full, at your choice. Please send your order number and photos as soon as you notice the problem.' },
            { h: '4. What cannot be refunded', b: 'For hygiene and drinking-water safety, opened or installed filter cartridges, RO membranes and UV lamps cannot be returned without a fault. Damage from incorrect installation, modification, misuse or use past the expiry date is also excluded.' },
            { h: '5. Refund method and timing', b: 'Refunds always return to the original payment account; we cannot pay out to a different account. PromptPay, TrueMoney and bank transfers usually clear in 3–7 business days. Card refunds usually clear in 7–14 business days, depending on your issuer. Shipping already incurred is not refunded.' },
            { h: '6. Cancelling an order', b: 'Before dispatch you may cancel at any time for a 100% refund. After dispatch, cancellation is handled as a return under clause 2.' },
            { h: '7. How to request a refund', b: 'Email contact@drovio.ai or message LINE @069zyidr with your order number, photos and a short description. We reply within one business day and reach a decision within three business days.' }
          ]
        },
        terms: {
          title: 'Terms of Service',
          updated: 'Last updated: 1 August 2026',
          intro: 'By placing an order you accept the terms below.',
          sections: [
            { h: '1. Who you are buying from', b: 'This site is operated by DROVIO TECHNOLOGY CO., LTD., registered in Thailand, which is the seller and the party issuing your tax invoice.' },
            { h: '2. Orders and prices', b: 'Prices are shown in Thai baht and include 7% VAT. An order is formed when we send the confirmation email. If a price is clearly wrong or stock is unavailable, we may cancel the order and refund you in full.' },
            { h: '3. Delivery and risk', b: 'We deliver to addresses within Thailand only. Risk passes to you on delivery to the address you provided. Redelivery costs caused by an incorrect address are payable by the buyer.' },
            { h: '4. Warranty and liability', b: 'Filter products carry a 30-day quality guarantee from delivery; hardware accessories carry a 12-month limited warranty. Our liability is capped at the amount paid for the order. Thai law governs these terms.' }
          ]
        },
        privacy: {
          title: 'Privacy Policy',
          updated: 'Last updated: 1 August 2026',
          intro: 'We handle your personal data under the Thai Personal Data Protection Act (PDPA).',
          sections: [
            { h: '1. What we collect', b: 'Name, mobile number, email, delivery address, plus company name and tax ID when you request a tax invoice. We never store your full card number.' },
            { h: '2. Why we use it', b: 'Only to process your order, arrange delivery, issue tax invoices, handle after-sales and refunds, and meet statutory bookkeeping and tax retention duties.' },
            { h: '3. Who we share it with', b: 'We pass the minimum necessary data to our payment provider and delivery carrier. We do not sell or rent your data to anyone else, except where the law requires disclosure.' },
            { h: '4. Your rights', b: 'You may ask to access, correct or delete your personal data at any time. Write to contact@drovio.ai and we respond within 30 days.' }
          ]
        }
      },
      footer: {
        links: { refund: 'Refund Policy', terms: 'Terms of Service', privacy: 'Privacy Policy' },
        merchant: {
          label: 'Merchant details',
          name: 'DROVIO TECHNOLOGY CO., LTD. (บริษัท โดรวิโอ เทคโนโลยี จำกัด)',
          addrL: 'Registered address', addr: '214/65 Moo 6, Thung Sukhla Subdistrict, Si Racha District, Chonburi Province 20230, Thailand',
          taxL: 'Tax ID', tax: '0205569021904',
          mailL: 'Support email', mail: 'contact@drovio.ai',
          lineL: 'LINE', line: '@069zyidr',
          telL: 'Support phone', tel: '+66 0984382766 (Mon–Sat 09:00–18:00 ICT)'
        },
        rights: '© 2026 DROVIO TECHNOLOGY CO., LTD. All rights reserved.'
      },
      modal: { close: 'Close' }
    },

    /* ---------------------------------------------------- ไทย */
    th: {
      label: 'ไทย', short: 'TH', code: 'th',
      ui: {
        back: 'กลับหน้าหลัก',
        eyebrow: 'ชำระเงิน',
        title: 'ซื้ออุปกรณ์เสริม',
        sub: 'ไส้กรองและอุปกรณ์แท้ Drovio · จัดส่งทั่วประเทศไทย',
        secure: 'เข้ารหัสด้วย TLS',
        banner: { title: 'ไส้กรองและอุปกรณ์แท้ Drovio', note: 'สำหรับตู้น้ำ RO อัจฉริยะ Drovio เท่านั้น ของแท้จากโรงงาน พร้อมบัตรรับประกัน' },
        sec: { items: 'รายการสินค้า', addons: 'อุปกรณ์เสริม', delivery: 'ข้อมูลผู้รับ', shipping: 'วิธีจัดส่ง', payment: 'วิธีชำระเงิน', summary: 'สรุปคำสั่งซื้อ' },
        itemsNote: 'ราคาเป็นเงินบาท (THB) รวมภาษีมูลค่าเพิ่ม 7% แล้ว',
        sku: 'รหัสสินค้า', unit: 'ราคาต่อชิ้น', qty: 'จำนวน', remove: 'นำออก', add: 'เพิ่มลงคำสั่งซื้อ', added: 'เพิ่มแล้ว',
        form: {
          name: 'ชื่อผู้รับ', phone: 'เบอร์โทรศัพท์', email: 'อีเมล',
          addr: 'ที่อยู่ บ้านเลขที่ ถนน อาคาร', city: 'จังหวัด', zip: 'รหัสไปรษณีย์',
          note: 'หมายเหตุการจัดส่ง (ไม่บังคับ)',
          invoice: 'ต้องการใบกำกับภาษีเต็มรูปแบบ',
          company: 'ชื่อบริษัท', taxid: 'เลขประจำตัวผู้เสียภาษี'
        },
        ship: [
          { t: 'จัดส่งมาตรฐาน', d: 'กรุงเทพฯ 2–4 วันทำการ ต่างจังหวัด 3–6 วันทำการ' },
          { t: 'ส่งด่วนวันถัดไป (กรุงเทพฯ)', d: 'สั่งก่อน 15:00 น. ได้รับในวันทำการถัดไป' },
          { t: 'รับสินค้าเองที่ร้าน', d: 'สาขาศรีราชา ชลบุรี จันทร์–ศุกร์ 09:00–18:00 น.' }
        ],
        pay: [
          { t: 'พร้อมเพย์ (QR)', d: 'สแกนจากแอปธนาคารใดก็ได้ ใช้เวลา 5 วินาที' },
          { t: 'LINE Pay', d: 'ยืนยันการชำระเงินในแอป LINE ได้ทันที' },
          { t: 'บัตรเครดิต / เดบิต', d: 'Visa · Mastercard · JCB รองรับ 3-D Secure' },
          { t: 'ทรูมันนี่ วอลเล็ท', d: 'ตัดจากยอดเงินในวอลเล็ท' },
          { t: 'WeChat Pay / Alipay', d: 'แปลงเป็นเงินบาทตามอัตราแลกเปลี่ยนประจำวัน' },
          { t: 'โอนผ่านธนาคาร', d: 'โอนและอัปโหลดสลิปภายใน 24 ชั่วโมง' }
        ],
        payNote: 'ทุกรายการชำระเป็นเงินบาท (THB) ชื่อร้านค้าที่ปรากฏในใบแจ้งยอดคือ DROVIO TECHNOLOGY CO., LTD. (Chonburi, TH)',
        sum: { subtotal: 'ยอดรวมสินค้า', shipping: 'ค่าจัดส่ง', vat: 'รวมภาษีมูลค่าเพิ่ม 7% แล้ว', total: 'ยอดที่ต้องชำระ', free: 'ฟรี', items: 'ชิ้น' },
        agree: { pre: 'ฉันได้อ่านและยอมรับ', refund: 'นโยบายการคืนเงิน', and: 'และ', terms: 'ข้อกำหนดการให้บริการ' },
        submit: 'ซื้ออุปกรณ์เสริม',
        needAgree: 'กรุณายอมรับนโยบายการคืนเงินและข้อกำหนดการให้บริการก่อน',
        refund: {
          label: 'นโยบายการคืนเงิน',
          line: 'สินค้าที่ยังไม่เปิดใช้งานคืนได้ภายใน 7 วันนับจากวันรับสินค้า สินค้าชำรุดคืนได้ภายใน 30 วัน คืนเงินเข้าช่องทางเดิม',
          link: 'อ่านนโยบายการคืนเงินฉบับเต็ม'
        },
        trust: ['คืนเงินเข้าช่องทางเดิม', 'คืนสินค้าได้ใน 7 วัน (ยังไม่เปิด)', 'รับประกันคุณภาพ 30 วัน']
      },
      success: {
        title: 'ได้รับคำสั่งซื้อแล้ว',
        body: 'ขอบคุณครับ เมื่อยืนยันการชำระเงินแล้ว เราจะจัดส่งภายใน 1 วันทำการ และแจ้งเลขพัสดุทาง SMS และอีเมล',
        orderNo: 'เลขที่คำสั่งซื้อ', amount: 'ยอดที่ต้องชำระ', method: 'วิธีชำระเงิน', ship: 'วิธีจัดส่ง',
        refundNote: 'หากต้องการยกเลิกหรือขอคืนเงิน กรุณาติดต่อเราตามนโยบายการคืนเงิน',
        back: 'กลับหน้าหลัก', print: 'พิมพ์ใบสั่งซื้อ'
      },
      policy: {
        refund: {
          title: 'นโยบายการคืนเงิน',
          updated: 'ปรับปรุงล่าสุด 1 สิงหาคม 2569',
          intro: 'นโยบายนี้ใช้กับไส้กรอง อุปกรณ์ และสินค้าที่ซื้อผ่านช่องทางทางการของ Drovio และใช้ควบคู่กับพระราชบัญญัติคุ้มครองผู้บริโภคของไทย โดยไม่กระทบสิทธิตามกฎหมายของคุณ',
          sections: [
            { h: '1. ขอบเขต', b: 'นโยบายนี้ใช้กับสินค้าที่จำหน่ายโดย DROVIO TECHNOLOGY CO., LTD. ("เรา") ผ่านเว็บไซต์นี้และจัดส่งภายในประเทศไทย ส่วนบริการเช่าเครื่องและความร่วมมือด้านพื้นที่เป็นไปตามสัญญาแยกต่างหาก' },
            { h: '2. คืนสินค้าภายใน 7 วัน โดยไม่ต้องระบุเหตุผล', b: 'ภายใน 7 วันนับจากวันรับสินค้า คุณสามารถคืนสินค้าที่ยังไม่เปิดใช้งาน ไม่ผ่านการใช้งาน และมีบรรจุภัณฑ์กับอุปกรณ์ครบถ้วน ผู้ซื้อเป็นผู้รับผิดชอบค่าส่งคืน และเราคืนเงินค่าสินค้าเต็มจำนวน' },
            { h: '3. สินค้าชำรุดหรือส่งผิด (30 วัน)', b: 'ภายใน 30 วันนับจากวันรับสินค้า หากสินค้าชำรุดจากการผลิต ส่งผิดรุ่น หรือเสียหายระหว่างขนส่ง เรารับผิดชอบค่าขนส่งทั้งไปและกลับ พร้อมเปลี่ยนสินค้าใหม่หรือคืนเงินเต็มจำนวนตามที่คุณเลือก กรุณาแจ้งเลขที่คำสั่งซื้อและรูปถ่ายทันทีที่พบปัญหา' },
            { h: '4. กรณีที่ไม่สามารถคืนได้', b: 'เพื่อความปลอดภัยด้านสุขอนามัยของน้ำดื่ม ไส้กรอง เมมเบรน RO และหลอด UV ที่เปิดใช้งานหรือติดตั้งแล้วไม่สามารถคืนได้ ยกเว้นกรณีชำรุด รวมถึงความเสียหายจากการติดตั้งผิดวิธี ดัดแปลง ใช้งานผิดประเภท หรือใช้เกินอายุสินค้า' },
            { h: '5. วิธีและระยะเวลาคืนเงิน', b: 'เราคืนเงินเข้าช่องทางการชำระเงินเดิมเท่านั้น ไม่สามารถเปลี่ยนบัญชีปลายทางได้ พร้อมเพย์ ทรูมันนี่ และการโอนผ่านธนาคารใช้เวลาประมาณ 3–7 วันทำการ บัตรเครดิต/เดบิตประมาณ 7–14 วันทำการ ขึ้นกับธนาคารผู้ออกบัตร ค่าจัดส่งที่เกิดขึ้นแล้วไม่สามารถคืนได้' },
            { h: '6. การยกเลิกคำสั่งซื้อ', b: 'ก่อนจัดส่ง คุณยกเลิกได้ทุกเมื่อและรับเงินคืนเต็มจำนวน 100% หากจัดส่งแล้ว จะดำเนินการเป็นการคืนสินค้าตามข้อ 2' },
            { h: '7. วิธีขอคืนเงิน', b: 'ส่งอีเมลถึง contact@drovio.ai หรือทัก LINE @069zyidr พร้อมเลขที่คำสั่งซื้อ รูปถ่าย และรายละเอียดปัญหา เราตอบกลับภายใน 1 วันทำการ และแจ้งผลภายใน 3 วันทำการ' }
          ]
        },
        terms: {
          title: 'ข้อกำหนดการให้บริการ',
          updated: 'ปรับปรุงล่าสุด 1 สิงหาคม 2569',
          intro: 'การสั่งซื้อบนเว็บไซต์นี้ถือว่าคุณยอมรับข้อกำหนดต่อไปนี้',
          sections: [
            { h: '1. ผู้ให้บริการ', b: 'เว็บไซต์นี้ดำเนินการโดย DROVIO TECHNOLOGY CO., LTD. ซึ่งจดทะเบียนในประเทศไทย และเป็นผู้ขายและผู้ออกใบกำกับภาษี' },
            { h: '2. คำสั่งซื้อและราคา', b: 'ราคาที่แสดงเป็นเงินบาทและรวมภาษีมูลค่าเพิ่ม 7% แล้ว คำสั่งซื้อสมบูรณ์เมื่อเราส่งอีเมลยืนยัน หากราคาผิดพลาดอย่างชัดเจนหรือสินค้าหมด เราขอสงวนสิทธิ์ยกเลิกคำสั่งซื้อและคืนเงินเต็มจำนวน' },
            { h: '3. การจัดส่งและความเสี่ยง', b: 'เราจัดส่งเฉพาะที่อยู่ภายในประเทศไทย ความเสี่ยงในสินค้าโอนไปยังผู้ซื้อเมื่อส่งถึงที่อยู่ที่ระบุไว้ ค่าจัดส่งซ้ำที่เกิดจากที่อยู่ไม่ถูกต้องเป็นภาระของผู้ซื้อ' },
            { h: '4. การรับประกันและความรับผิด', b: 'สินค้ากลุ่มไส้กรองรับประกันคุณภาพ 30 วันนับจากวันรับสินค้า อุปกรณ์ฮาร์ดแวร์รับประกันแบบจำกัด 12 เดือน ความรับผิดของเราจำกัดไม่เกินยอดที่ชำระจริงในคำสั่งซื้อนั้น และใช้กฎหมายไทยบังคับ' }
          ]
        },
        privacy: {
          title: 'นโยบายความเป็นส่วนตัว',
          updated: 'ปรับปรุงล่าสุด 1 สิงหาคม 2569',
          intro: 'เราดูแลข้อมูลส่วนบุคคลของคุณตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล (PDPA)',
          sections: [
            { h: '1. ข้อมูลที่เก็บ', b: 'ชื่อ เบอร์โทรศัพท์ อีเมล ที่อยู่จัดส่ง รวมถึงชื่อบริษัทและเลขประจำตัวผู้เสียภาษีเมื่อคุณขอใบกำกับภาษี เราไม่จัดเก็บเลขบัตรเครดิตแบบเต็ม' },
            { h: '2. วัตถุประสงค์', b: 'ใช้เพื่อดำเนินการคำสั่งซื้อ จัดส่งสินค้า ออกใบกำกับภาษี บริการหลังการขายและการคืนเงิน รวมถึงการเก็บเอกสารทางบัญชีและภาษีตามที่กฎหมายกำหนด' },
            { h: '3. การเปิดเผยแก่บุคคลที่สาม', b: 'เราส่งข้อมูลเท่าที่จำเป็นให้ผู้ให้บริการชำระเงินและบริษัทขนส่ง เราไม่ขายหรือให้เช่าข้อมูลของคุณแก่บุคคลอื่น เว้นแต่กฎหมายกำหนด' },
            { h: '4. สิทธิของคุณ', b: 'คุณขอเข้าถึง แก้ไข หรือลบข้อมูลส่วนบุคคลได้ทุกเมื่อ ติดต่อ contact@drovio.ai เราจะตอบกลับภายใน 30 วัน' }
          ]
        }
      },
      footer: {
        links: { refund: 'นโยบายการคืนเงิน', terms: 'ข้อกำหนดการให้บริการ', privacy: 'นโยบายความเป็นส่วนตัว' },
        merchant: {
          label: 'ข้อมูลผู้ประกอบการ',
          name: 'บริษัท โดรวิโอ เทคโนโลยี จำกัด (DROVIO TECHNOLOGY CO., LTD.)',
          addrL: 'ที่อยู่จดทะเบียน', addr: '214/65 หมู่ที่ 6 ตำบลทุ่งสุขลา อำเภอศรีราชา จังหวัดชลบุรี 20230',
          taxL: 'เลขประจำตัวผู้เสียภาษี', tax: '0205569021904',
          mailL: 'อีเมลฝ่ายบริการ', mail: 'contact@drovio.ai',
          lineL: 'LINE', line: '@069zyidr',
          telL: 'โทรศัพท์', tel: '+66 0984382766 (จันทร์–เสาร์ 09:00–18:00 น.)'
        },
        rights: '© 2026 DROVIO TECHNOLOGY CO., LTD. สงวนลิขสิทธิ์'
      },
      modal: { close: 'ปิด' }
    }
  },

  /* 商品名称按语言拆分；价格与货号在页面文件的 CATALOG 中 */
  products: {
    zh: {
      pp: { n: 'PP 沉淀滤芯 5 微米', s: '第 1 级 · 建议 3–6 个月更换' },
      cto: { n: '前置活性炭滤芯 CTO', s: '第 2 级 · 除余氯与异味 · 建议 6 个月更换' },
      ro: { n: 'RO 反渗透膜 400 GPD', s: '第 4 级 · 核心滤芯 · 建议 24 个月更换' },
      post: { n: '后置矿物质滤芯 T33', s: '第 5–6 级 · 回添矿物质 · 建议 12 个月更换' },
      uv: { n: 'UV-C 紫外线灯管 11W', s: '出水口杀菌 · 建议 12 个月更换' },
      kit: { n: '滤瓶扳手与 O 型圈套件', s: '更换工具 · 含 6 只密封圈' }
    },
    en: {
      pp: { n: 'Sediment PP filter, 5 micron', s: 'Stage 1 · Replace every 3–6 months' },
      cto: { n: 'Pre-carbon CTO filter', s: 'Stage 2 · Removes chlorine and odour · Every 6 months' },
      ro: { n: 'RO membrane, 400 GPD', s: 'Stage 4 · Core element · Every 24 months' },
      post: { n: 'Post-carbon mineral filter T33', s: 'Stage 5–6 · Adds minerals back · Every 12 months' },
      uv: { n: 'UV-C lamp, 11W', s: 'Sterilises at the outlet · Every 12 months' },
      kit: { n: 'Housing wrench and O-ring set', s: 'Service tool · Includes 6 seals' }
    },
    th: {
      pp: { n: 'ไส้กรอง PP 5 ไมครอน', s: 'ขั้นที่ 1 · เปลี่ยนทุก 3–6 เดือน' },
      cto: { n: 'ไส้กรองคาร์บอน CTO', s: 'ขั้นที่ 2 · กำจัดคลอรีนและกลิ่น · เปลี่ยนทุก 6 เดือน' },
      ro: { n: 'เมมเบรน RO 400 GPD', s: 'ขั้นที่ 4 · ไส้กรองหลัก · เปลี่ยนทุก 24 เดือน' },
      post: { n: 'ไส้กรองแร่ธาตุ T33', s: 'ขั้นที่ 5–6 · เติมแร่ธาตุกลับ · เปลี่ยนทุก 12 เดือน' },
      uv: { n: 'หลอด UV-C 11 วัตต์', s: 'ฆ่าเชื้อที่จุดจ่ายน้ำ · เปลี่ยนทุก 12 เดือน' },
      kit: { n: 'ประแจถอดกระบอกกรองและชุดโอริง', s: 'อุปกรณ์เปลี่ยนไส้กรอง · มีซีล 6 ชิ้น' }
    }
  }
};
