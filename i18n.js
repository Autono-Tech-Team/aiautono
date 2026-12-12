/* =====================================================================
   AI AUTONO — i18n.js
   Centralized 3-Language System: English (en) / Myanmar (my) / Thai (th)
   ---------------------------------------------------------------------
   - Persists user choice in localStorage key "aiautono_lang"
   - Lossless switching between EN, MY, TH across all 9 pages
   - Preserves synced Facebook Articles & Videos content untouched
   - Easy to edit any Myanmar or Thai wording in one place
   ===================================================================== */
(function () {
  var LANG_KEY = 'aiautono_lang';
  var LABELS = { en: 'EN', my: 'မြန်မာ', th: 'ไทย' };

  /* Exact English -> [Myanmar, Thai] dictionary */
  var DICT = {
    /* Navigation & Global */
    'Home': ['ပင်မစာမျက်နှာ', 'หน้าแรก'],
    'Services': ['ဝန်ဆောင်မှုများ', 'บริการ'],
    'Industries': ['လုပ်ငန်းကဏ္ဍများ', 'อุตสาหกรรม'],
    'Work': ['လုပ်ဆောင်ချက်များ', 'ผลงาน'],
    'Resources': ['အရင်းအမြစ်များ', 'แหล่งความรู้'],
    'Articles': ['ဆောင်းပါးများ', 'บทความ'],
    'Videos': ['ဗီဒီယိုများ', 'วิดีโอ'],
    'Team': ['အဖွဲ့သားများ', 'ทีมงาน'],
    'About': ['ကျွန်ုပ်တို့အကြောင်း', 'เกี่ยวกับเรา'],
    'Contact': ['ဆက်သွယ်ရန်', 'ติดต่อเรา'],
    'Book a consultation': ['အခမဲ့ တိုင်ပင်ရန်', 'นัดปรึกษาฟรี'],
    'Book a free consultation': ['အခမဲ့ တိုင်ပင်ဆွေးနွေးရန်', 'นัดปรึกษาฟรี'],
    'Explore services': ['ဝန်ဆောင်မှုများ ကြည့်ရန်', 'ดูบริการทั้งหมด'],

    /* Hero */
    'Your Business Leverage Partner': ['သင့်လုပ်ငန်း တိုးတက်စေမည့် မိတ်ဖက်', 'พันธมิตรเพิ่มพลังธุรกิจของคุณ'],
    'SCALE YOUR': ['သင့်အချိန်ကို', 'ขยายเวลา'],
    'TIME': ['အကျိုးရှိရှိ တိုးချဲ့ပါ', 'ของคุณ'],
    'AI AUTONO helps small and medium businesses automate operations, cut manual work, and scale faster — from AI chatbots and workflows to full custom systems.': [
      'AI AUTONO သည် SME လုပ်ငန်းများအတွက် လုပ်ငန်းလည်ပတ်မှုများကို Automation ဖြင့် အလိုလိုလည်ပတ်စေပြီး လူအားသုံးအလုပ်များလျှော့ချကာ ပိုမိုမြန်ဆန်စွာ တိုးချဲ့နိုင်ရန် AI Chatbot၊ Workflow နှင့် Custom System များ တည်ဆောက်ပေးပါသည်။',
      'AI AUTONO ช่วยให้ธุรกิจ SME ทำงานแบบอัตโนมัติ ลดงานซ้ำซ้อน และขยายธุรกิจได้เร็วขึ้น ตั้งแต่ AI แชทบอท เวิร์กโฟลว์ ไปจนถึงระบบที่ออกแบบเฉพาะองค์กร'
    ],

    /* Stats band */
    'Core Business Modules': ['အဓိက လုပ်ငန်း Module များ', 'โมดูลธุรกิจหลัก'],
    'Owner, HR, Sales, CRM, Marketing, Finance': ['Owner, HR, Sales, CRM, Marketing, Finance', 'Owner, HR, Sales, CRM, Marketing, Finance'],
    'Instant Lead Response': ['ချက်ချင်း Lead ပြန်ဖြေမှု', 'ตอบกลับลูกค้าทันที'],
    'Zero off-hours inquiry drop-off': ['အလုပ်ချိန်ပြင်ပ Inquiry လုံးဝမလွတ်စေခြင်း', 'ไม่พลาดทุกการติดต่อแม้หลังเวลาทำการ'],
    '15+ hrs': ['၁၅+ နာရီ', '15+ ชม.'],
    'Saved Weekly / Team': ['အဖွဲ့လိုက် အပတ်စဉ် သက်သာချိန်', 'ประหยัดเวลาต่อสัปดาห์ / ทีม'],
    'Backed by our 45-day trial & pilot benchmarks': ['၄၅ ရက် အခမဲ့စမ်းသပ်မှုနှင့် Pilot ရလဒ်များအပေါ် အခြေခံထားသည်', 'อ้างอิงจากผลทดลองใช้งาน 45 วันและโครงการนำร่องของเรา'],
    '5–7 Days': ['၅–၇ ရက်', '5–7 วัน'],
    'Fast System Deployment': ['မြန်ဆန်သော စနစ်တပ်ဆင်မှု', 'ติดตั้งระบบรวดเร็ว'],
    'Aligned with our 45-day trial onboarding': ['၄၅ ရက် အခမဲ့စမ်းသပ်မှု Onboarding နှင့် ချိတ်ဆက်ထားသည်', 'สอดคล้องกับการเริ่มต้นใช้งานทดลองฟรี 45 วัน'],

    /* Six Core Modules */
    'What we automate': ['ကျွန်ုပ်တို့ Automate လုပ်ပေးသည်များ', 'สิ่งที่เราทำให้เป็นอัตโนมัติ'],
    'Six core business modules': ['အဓိက လုပ်ငန်း Module (၆) ခု', '6 โมดูลธุรกิจหลัก'],
    'Connected ERP workspaces and AI workflows built for SME operations.': [
      'SME လုပ်ငန်းလည်ပတ်မှုများအတွက် ချိတ်ဆက်ထားသော ERP Workspace နှင့် AI Workflow များ။',
      'ระบบ ERP และเวิร์กโฟลว์ AI ที่เชื่อมต่อกัน สร้างมาเพื่อธุรกิจ SME โดยเฉพาะ'
    ],
    'Owner Dashboard': ['Owner Dashboard', 'แดชบอร์ดผู้บริหาร (Owner Dashboard)'],
    'Live cash flow, sales & team performance in one view': [
      'ငွေသားစီးဆင်းမှု၊ အရောင်းနှင့် အဖွဲ့လိုက်စွမ်းဆောင်ရည်ကို တစ်နေရာတည်းတွင် တိုက်ရိုက်ကြည့်ရှုနိုင်ခြင်း',
      'ดูกระแสเงินสด ยอดขาย และผลงานทีมแบบเรียลไทม์ในหน้าเดียว'
    ],
    'People & HR': ['လူ့စွမ်းအားအရင်းအမြစ် (HR)', 'ฝ่ายบุคคลและ HR'],
    'Employees, departments, roles & self-service': [
      'ဝန်ထမ်းများ၊ ဌာနများ၊ ရာထူးတာဝန်များနှင့် Self-Service စနစ်',
      'จัดการพนักงาน แผนก บทบาท และบริการตนเองของพนักงาน'
    ],
    'Sales': ['အရောင်းကဏ္ဍ (Sales)', 'ฝ่ายขาย (Sales)'],
    'Inbox, pipeline, targets & fast lead replies': [
      'Inbox၊ အရောင်း Pipeline၊ Target များနှင့် မြန်ဆန်သော Lead ပြန်ဖြေမှု',
      'กล่องข้อความ ไปป์ไลน์การขาย เป้าหมาย และการตอบลีดอย่างรวดเร็ว'
    ],
    'CRM': ['ဖောက်သည်စီမံခန့်ခွဲမှု (CRM)', 'ระบบลูกค้าสัมพันธ์ (CRM)'],
    'Customer interest levels, follow-ups & lifecycle stages': [
      'ဖောက်သည် စိတ်ဝင်စားမှုအဆင့်၊ Follow-up နှင့် Lifecycle အဆင့်ဆင့်',
      'ระดับความสนใจของลูกค้า การติดตามผล และขั้นตอนความสัมพันธ์ลูกค้า'
    ],
    'Marketing': ['မားကတ်တင်း (Marketing)', 'การตลาด (Marketing)'],
    'Content, publishing, ads & performance': [
      'Content၊ Post တင်ခြင်း၊ ကြော်ငြာနှင့် ရလဒ်စွမ်းဆောင်ရည်',
      'คอนเทนต์ การเผยแพร่ โฆษณา และการวัดผล'
    ],
    'Finance': ['ဘဏ္ဍာရေး (Finance)', 'การเงิน (Finance)'],
    'Chart of accounts, invoices & automated workflows': [
      'စာရင်းဇယား၊ Invoice များနှင့် အလိုလိုလည်ပတ်သော ဘဏ္ဍာရေး Workflow များ',
      'ผังบัญชี ใบแจ้งหนี้ และเวิร์กโฟลว์การเงินอัตโนมัติ'
    ],
    'See all modules': ['Module အားလုံးကြည့်ရန်', 'ดูโมดูลทั้งหมด'],

    /* 45-Day Free Trial CTA */
    'Run Your Business Smarter with AI & ERP — Try Free for 45 Days': [
      'AI နှင့် ERP ဖြင့် သင့်လုပ်ငန်းကို ပိုမိုထက်မြက်စွာ စီမံပါ — ၄၅ ရက် အခမဲ့ စမ်းသပ်ပါ',
      'บริหารธุรกิจให้ฉลาดขึ้นด้วย AI & ERP — ทดลองใช้ฟรี 45 วัน'
    ],
    'Get live Owner Dashboard visibility, automated workflows, and connected team workspaces before committing.': [
      'အတည်မပြုမီ Live Owner Dashboard၊ အလိုလိုလည်ပတ်သော Workflow များနှင့် ချိတ်ဆက်ထားသော Team Workspace များကို ကိုယ်တိုင်စမ်းသပ်ကြည့်ရှုပါ။',
      'สัมผัสแดชบอร์ดผู้บริหารแบบเรียลไทม์ เวิร์กโฟลว์อัตโนมัติ และพื้นที่ทำงานทีมที่เชื่อมต่อกันก่อนตัดสินใจ'
    ],
    'Start 45-Day Free Trial': ['၄၅ ရက် အခမဲ့စမ်းသပ်ရန်', 'เริ่มทดลองใช้ฟรี 45 วัน'],
    'Book Free Audit': ['အခမဲ့ Audit ကြိုတင်ချိန်းရန်', 'จองตรวจระบบฟรี'],

    /* Packages A/B/C */
    'Packages': ['ပက်ကေ့ချ်များ', 'แพ็กเกจ'],
    'Packages built for every stage': ['လုပ်ငန်းအဆင့်တိုင်းအတွက် ပက်ကေ့ချ်များ', 'แพ็กเกจที่ออกแบบมาเพื่อทุกช่วงการเติบโต'],
    'Launching soon': ['မကြာမီ ထွက်ရှိမည်', 'เร็วๆ นี้'],
    'Package A — Starter': ['Package A — Starter', 'แพ็กเกจ A — Starter'],
    'Core automation and essential workflows for getting started quickly.': [
      'အမြန်ဆုံး စတင်နိုင်ရန် အဓိက Automation နှင့် မရှိမဖြစ် Workflow များ။',
      'ระบบอัตโนมัติหลักและเวิร์กโฟลว์ที่จำเป็นเพื่อเริ่มต้นได้อย่างรวดเร็ว'
    ],
    'Ask about this package': ['ဤပက်ကေ့ချ်အကြောင်း မေးမြန်းရန်', 'สอบถามเกี่ยวกับแพ็กเกจนี้'],
    'Package B — Growth': ['Package B — Growth', 'แพ็กเกจ B — Growth'],
    'Expanded team workflows, CRM/ERP alignment, and added support options.': [
      'တိုးချဲ့ထားသော Team Workflow များ၊ CRM/ERP ချိတ်ဆက်မှုနှင့် ထပ်ဆောင်း Support ရွေးချယ်စရာများ။',
      'เวิร์กโฟลว์ทีมที่ขยายขึ้น การเชื่อมต่อ CRM/ERP และตัวเลือกการสนับสนุนเพิ่มเติม'
    ],
    'Package C — Enterprise': ['Package C — Enterprise', 'แพ็กเกจ C — Enterprise'],
    'Full multi-department automation, Owner Dashboard, and tailored service levels.': [
      'ဌာနပေါင်းစုံ Automation အပြည့်အစုံ၊ Owner Dashboard နှင့် လုပ်ငန်းအလိုက် သတ်မှတ်ထားသော Service Level များ။',
      'ระบบอัตโนมัติครบทุกแผนก Owner Dashboard และระดับบริการที่ปรับแต่งเฉพาะองค์กร'
    ],
    'Each package includes tailored service levels (SLAs), value-added services (VAS), and add-on options.': [
      'ပက်ကေ့ချ်တိုင်းတွင် လုပ်ငန်းအလိုက် SLA ဝန်ဆောင်မှုအဆင့်များ၊ Value-Added Services (VAS) နှင့် Add-on ရွေးချယ်စရာများ ပါဝင်ပါသည်။',
      'ทุกแพ็กเกจมาพร้อมระดับการให้บริการ (SLA) บริการเสริม (VAS) และตัวเลือกเพิ่มเติมที่ปรับให้เหมาะกับธุรกิจ'
    ],

    /* ROI Calculator */
    'Savings calculator': ['အချိန်နှင့်ငွေ သက်သာမှု တွက်ချက်စက်', 'เครื่องคำนวณความคุ้มค่า'],
    'See how much you could save': ['သင်ဘယ်လောက် သက်သာနိုင်မလဲ တွက်ကြည့်ပါ', 'ดูว่าคุณประหยัดได้มากแค่ไหน'],
    'Drag the sliders to estimate the time and money automation could free up.': [
      'Automation သုံးခြင်းဖြင့် သက်သာနိုင်မည့် အချိန်နှင့် ငွေပမာဏကို Slider များဆွဲ၍ ခန့်မှန်းကြည့်ပါ။',
      'เลื่อนแถบเพื่อประเมินเวลาและค่าใช้จ่ายที่ระบบอัตโนมัติช่วยประหยัดให้คุณได้'
    ],
    'Team members on repetitive work': ['ထပ်တလဲလဲ အလုပ်လုပ်နေရသော ဝန်ထမ်းဦးရေ', 'จำนวนพนักงานที่ทำงานซ้ำซ้อน'],
    'Hours/week each spends on them': ['တစ်ဦးချင်း တစ်ပတ်ကုန်ချိန် (နာရီ)', 'ชั่วโมง/สัปดาห์ ที่แต่ละคนใช้กับงานนี้'],
    'Average hourly cost': ['တစ်နာရီ ပျမ်းမျှကုန်ကျစရိတ်', 'ต้นทุนเฉลี่ยต่อชั่วโมง'],
    'How much we can automate': ['Automate လုပ်နိုင်မည့် ရာခိုင်နှုန်း', 'สัดส่วนที่ทำให้เป็นอัตโนมัติได้'],
    'hours / month saved': ['နာရီ / တစ်လ သက်သာချိန်', 'ชั่วโมง / เดือน ที่ประหยัดได้'],
    '/ month ·': ['/ တစ်လ ·', '/ เดือน ·'],
    '/ year': ['/ တစ်နှစ်', '/ ปี'],
    'Get this automated': ['ဤအလုပ်ကို Automate လုပ်ရန်', 'เริ่มทำระบบอัตโนมัติเลย'],
    'Estimate only — actual results depend on your workflows.': [
      'ခန့်မှန်းခြေသာ ဖြစ်ပါသည် — တကယ့်ရလဒ်သည် သင့်လုပ်ငန်း Workflow အပေါ် မူတည်ပါသည်။',
      'เป็นการประมาณการเท่านั้น — ผลลัพธ์จริงขึ้นอยู่กับเวิร์กโฟลว์ของคุณ'
    ],

    /* Testimonials */
    'Testimonials': ['ဖောက်သည်များ၏ သုံးသပ်ချက်', 'เสียงจากลูกค้า'],
    'What clients say': ['ကျွန်ုပ်တို့ ဖောက်သည်များ ပြောကြားချက်', 'สิ่งที่ลูกค้าพูดถึงเรา'],
    'With AI Autono handling our marketing workflows and automated follow-ups, we save hours of repetitive campaign work every week. Leads get nurtured consistently across channels while our team focuses on growth.': [
      'AI Autono က ကျွန်တော်တို့ရဲ့ Marketing workflow နဲ့ Auto follow-up တွေကို တာဝန်ယူပေးလိုက်တော့ အပတ်တိုင်း ထပ်တလဲလဲလုပ်ရတဲ့ campaign အလုပ်ချိန်တွေ အများကြီးသက်သာသွားပါတယ်။ Channel အားလုံးက Lead တွေကို ပုံမှန် Follow-up လုပ်ပေးနေပြီး အဖွဲ့သားတွေက လုပ်ငန်းတိုးချဲ့ဖို့ပဲ အာရုံစိုက်နိုင်လာပါတယ်။',
      'เมื่อ AI Autono เข้ามาดูแลเวิร์กโฟลว์การตลาดและการติดตามลูกค้าอัตโนมัติ เราประหยัดเวลาจากงานแคมเปญซ้ำๆ ได้หลายชั่วโมงทุกสัปดาห์ ลีดได้รับการดูแลอย่างสม่ำเสมอทุกช่องทาง ขณะที่ทีมโฟกัสกับการเติบโตได้เต็มที่'
    ],
    'Marketing Automation': ['Marketing Automation', 'ระบบการตลาดอัตโนมัติ'],
    'Automating our meal orders and HR attendance took hours of daily manual work off our plate. Customer inquiries get instant replies, orders flow straight to the kitchen, and our team ops run smoothly without constant chasing.': [
      'အစားအသောက် အော်ဒါနဲ့ HR Attendance တွေကို Automation လုပ်လိုက်တာကြောင့် နေ့စဉ် လူအားနဲ့လုပ်ရတဲ့ နာရီတွေ အများကြီးသက်သာသွားပါတယ်။ ဖောက်သည်မေးမြန်းချက်တွေ ချက်ချင်းပြန်ဖြေပေးနိုင်ပြီး အော်ဒါတွေ မီးဖိုချောင်ဆီ တန်းဝင်ကာ အဖွဲ့လုပ်ငန်းတွေလည်း ချောချောမွေ့မွေ့ လည်ပတ်နေပါတယ်။',
      'การทำระบบอัตโนมัติสำหรับออเดอร์อาหารและการลงเวลา HR ช่วยลดงานมือได้หลายชั่วโมงต่อวัน คำถามลูกค้าได้รับคำตอบทันที ออเดอร์ส่งตรงเข้าครัว และงานทีมดำเนินไปอย่างราบรื่นไม่ต้องคอยตาม'
    ],
    'HR & Order Automation': ['HR နှင့် Order Automation', 'ระบบ HR และออเดอร์อัตโนมัติ'],

    /* Final CTA & Footer */
    "Let's automate your business": ['သင့်လုပ်ငန်းကို Automation ဖြင့် စတင်လိုက်ပါ', 'มาทำให้ธุรกิจของคุณทำงานอัตโนมัติกันเถอะ'],
    "Tell us about your business and we'll show you exactly where AI and automation can save time and money — free, no obligation.": [
      'သင့်လုပ်ငန်းအကြောင်း ပြောပြပေးပါ — AI နှင့် Automation ဖြင့် အချိန်နှင့်ငွေ ဘယ်နေရာတွေမှာ သက်သာနိုင်မလဲ အခမဲ့ ပြသဆွေးနွေးပေးပါမည်။',
      'บอกเล่าเกี่ยวกับธุรกิจของคุณ แล้วเราจะชี้จุดที่ AI และระบบอัตโนมัติช่วยประหยัดเวลาและค่าใช้จ่ายได้จริง — ฟรี ไม่มีข้อผูกมัด'
    ],
    'Intelligent automation solutions for SME businesses. Automate operations, cut manual work, and scale with AI.': [
      'SME လုပ်ငန်းများအတွက် AI Automation စနစ်များ။ လုပ်ငန်းလည်ပတ်မှုကို အလိုလိုလည်ပတ်စေပြီး လူအားသုံးအလုပ်များလျှော့ချကာ AI ဖြင့် တိုးချဲ့ပါ။',
      'โซลูชันระบบอัตโนมัติอัจฉริยะสำหรับธุรกิจ SME ลดงานซ้ำซ้อนและขยายธุรกิจด้วย AI'
    ],
    'Get tips': ['စာရင်းသွင်းရန်', 'รับเคล็ดลับ'],
    "Thanks! You're subscribed to automation tips.": ['ကျေးဇူးတင်ပါသည်! Automation အကြံပြုချက်များ စာရင်းသွင်းပြီးပါပြီ။', 'ขอบคุณ! คุณสมัครรับเคล็ดลับระบบอัตโนมัติเรียบร้อยแล้ว'],
    'Follow us': ['ကျွန်ုပ်တို့ကို Follow လုပ်ရန်', 'ติดตามเรา'],
    'AI Solutions': ['AI ဝန်ဆောင်မှုများ', 'โซลูชัน AI'],
    'Business Automation': ['လုပ်ငန်း Automation', 'ระบบธุรกิจอัตโนมัติ'],
    'HR & Operations': ['HR နှင့် လုပ်ငန်းလည်ပတ်မှု', 'HR และการดำเนินงาน'],
    'Custom Development': ['Custom စနစ်တည်ဆောက်ခြင်း', 'พัฒนาระบบเฉพาะทาง'],
    'Company': ['ကုမ္ပဏီ', 'บริษัท'],
    'Our Work': ['ကျွန်ုပ်တို့၏ လုပ်ဆောင်ချက်များ', 'ผลงานของเรา'],
    'Connect': ['ဆက်သွယ်ရန်', 'ติดต่อ'],
    'AI AUTONO. All rights reserved.': ['AI AUTONO. မူပိုင်ခွင့်အားလုံး ထိန်းသိမ်းထားသည်။', 'AI AUTONO. สงวนลิขสิทธิ์ทั้งหมด'],

    /* Chatbot */
    'Ask AI': ['AI ကို မေးရန်', 'ถาม AI'],
    'AI AUTONO Assistant': ['AI AUTONO လက်ထောက်', 'ผู้ช่วย AI AUTONO'],
    '● Online — instant replies': ['● အွန်လိုင်း — ချက်ချင်းပြန်ဖြေပေးသည်', '● ออนไลน์ — ตอบกลับทันที'],
    'What do you offer?': ['ဘာဝန်ဆောင်မှုတွေ ရှိလဲ?', 'มีบริการอะไรบ้าง?'],
    'How much does it cost?': ['ကုန်ကျစရိတ် ဘယ်လောက်လဲ?', 'ราคาเท่าไหร่?'],
    'Automate my Facebook page': ['Facebook Page ကို Automate လုပ်ချင်တယ်', 'ทำเพจ Facebook อัตโนมัติ'],
    'Book a call': ['ဖုန်းဆက်တိုင်ပင်ရန်', 'นัดโทรปรึกษา'],

    /* Services Page */
    'What we do': ['ကျွန်ုပ်တို့ လုပ်ဆောင်ပေးသည်များ', 'สิ่งที่เราทำ'],
    'End-to-end AI & automation': ['အစအဆုံး AI နှင့် Automation စနစ်များ', 'AI และระบบอัตโนมัติครบวงจร'],
    'Seven areas of expertise covering everything from intelligent assistants to fully custom business platforms — all built for SMEs.': [
      'AI လက်ထောက်များမှသည် စိတ်ကြိုက် Custom Business Platform များအထိ SME လုပ်ငန်းများအတွက် အထူးတည်ဆောက်ထားသော ကျွမ်းကျင်မှုကဏ္ဍ (၇) ခု။',
      'ความเชี่ยวชาญ 7 ด้าน ตั้งแต่ผู้ช่วย AI อัจฉริยะไปจนถึงแพลตฟอร์มธุรกิจแบบกำหนดเอง สร้างมาเพื่อ SME โดยเฉพาะ'
    ],
    'Core ERP & automation': ['အဓိက ERP နှင့် Automation', 'ERP หลักและระบบอัตโนมัติ'],
    'Connected workspaces and AI automation across every core department.': [
      'အဓိက ဌာနတိုင်းအတွက် ချိတ်ဆက်ထားသော Workspace နှင့် AI Automation စနစ်များ။',
      'พื้นที่ทำงานที่เชื่อมต่อกันและระบบ AI อัตโนมัติครบทุกแผนกหลัก'
    ],
    'Real-Time Revenue & Cash Flow Intelligence:': ['တိုက်ရိုက် ဝင်ငွေနှင့် ငွေသားစီးဆင်းမှု အချက်အလက်:', 'ข้อมูลรายได้และกระแสเงินสดแบบเรียลไทม์:'],
    'Live financial overview tracking income, expenses, and current cash flow.': [
      'ဝင်ငွေ၊ ထွက်ငွေနှင့် လက်ရှိ ငွေသားစီးဆင်းမှုကို တိုက်ရိုက်ခြေရာခံနိုင်သော ဘဏ္ဍာရေးအနှစ်ချုပ်။',
      'ภาพรวมการเงินแบบเรียลไทม์ ติดตามรายรับ รายจ่าย และกระแสเงินสดปัจจุบัน'
    ],
    'Cross-Departmental Performance Metrics:': ['ဌာနပေါင်းစုံ စွမ်းဆောင်ရည် KPI များ:', 'ตัวชี้วัดผลงานข้ามแผนก:'],
    'Consolidated KPIs showing HR, Sales, CRM, and Finance performance in one view.': [
      'HR, Sales, CRM နှင့် Finance စွမ်းဆောင်ရည် KPI များကို တစ်နေရာတည်းတွင် စုစည်းပြသပေးခြင်း။',
      'รวม KPI ของ HR, Sales, CRM และการเงินไว้ในมุมมองเดียว'
    ],
    'Predictive Sales Forecasting:': ['AI အရောင်းခန့်မှန်းချက်:', 'การคาดการณ์ยอดขายด้วย AI:'],
    'AI-driven sales projections based on active CRM pipelines and historical trends.': [
      'လက်ရှိ CRM Pipeline နှင့် အရင်ဒေတာများအပေါ် အခြေခံ၍ AI ဖြင့် အရောင်းခန့်မှန်းပေးခြင်း။',
      'คาดการณ์ยอดขายด้วย AI จากไปป์ไลน์ CRM ปัจจุบันและแนวโน้มในอดีต'
    ],
    'Visual Charts & Graphs:': ['ရှင်းလင်းသော ဂရပ်နှင့် ဇယားများ:', 'กราฟและแผนภูมิที่เข้าใจง่าย:'],
    'Clean visual summaries enabling business owners to make instant data-backed decisions.': [
      'လုပ်ငန်းရှင်များ ဒေတာအခြေခံ၍ ချက်ချင်းဆုံးဖြတ်ချက်ချနိုင်စေမည့် ရှင်းလင်းသော ဂရပ်အနှစ်ချုပ်များ။',
      'สรุปภาพรวมด้วยกราฟที่ชัดเจน ช่วยให้เจ้าของธุรกิจตัดสินใจบนข้อมูลได้ทันที'
    ],
    'Capabilities': ['စွမ်းဆောင်ရည်များ', 'ความสามารถของเรา'],
    'Custom AI & Integration Services': ['Custom AI နှင့် စနစ်ချိတ်ဆက်မှု ဝန်ဆောင်မှုများ', 'บริการ AI และการเชื่อมต่อระบบแบบกำหนดเอง'],
    'Intelligent assistants that talk to your customers, answer questions, qualify leads and book consultations — day and night.': [
      'နေ့ညမရွေး ဖောက်သည်များနှင့် စကားပြော၊ မေးခွန်းဖြေ၊ Lead စစ်ထုတ်ပြီး ရက်ချိန်းယူပေးနိုင်သော AI လက်ထောက်များ။',
      'ผู้ช่วยอัจฉริยะที่พูดคุยกับลูกค้า ตอบคำถาม คัดกรองลีด และนัดหมายปรึกษาได้ตลอด 24 ชั่วโมง'
    ],
    'AI Chatbot': ['AI Chatbot', 'AI แชทบอท'],
    'AI Sales Agent': ['AI အရောင်းကိုယ်စားလှယ်', 'AI ตัวแทนขาย'],
    'AI Voice Agent': ['AI အသံလက်ထောက်', 'AI ผู้ช่วยเสียง'],
    'Customer Support AI': ['ဖောက်သည်ဝန်ဆောင်မှု AI', 'AI ดูแลลูกค้า'],
    'Knowledge Base': ['Knowledge Base', 'ฐานความรู้'],
    'Lead Qualification': ['Lead စစ်ထုတ်ခြင်း', 'คัดกรองลีด'],
    'Connect your apps and turn manual, repetitive processes into reliable automated workflows with approvals and alerts.': [
      'သင့် App များကို ချိတ်ဆက်ပြီး ထပ်တလဲလဲ လူအားသုံးလုပ်ငန်းစဉ်များကို ခွင့်ပြုချက်နှင့် သတိပေးချက်ပါသော ယုံကြည်စိတ်ချရသည့် Workflow များအဖြစ် ပြောင်းလဲပေးခြင်း။',
      'เชื่อมต่อแอปของคุณและเปลี่ยนงานซ้ำซ้อนให้เป็นเวิร์กโฟลว์อัตโนมัติที่เชื่อถือได้ พร้อมระบบอนุมัติและแจ้งเตือน'
    ],
    'Workflow Automation (n8n)': ['Workflow Automation (n8n)', 'เวิร์กโฟลว์อัตโนมัติ (n8n)'],
    'Process Automation': ['လုပ်ငန်းစဉ် Automation', 'กระบวนการอัตโนมัติ'],
    'Task Automation': ['တာဝန်ခွဲဝေမှု Automation', 'งานอัตโนมัติ'],
    'Approval Systems': ['ခွင့်ပြုချက်စနစ်များ', 'ระบบอนุมัติ'],
    'Operations Automation': ['လုပ်ငန်းလည်ပတ်မှု Automation', 'ระบบปฏิบัติการอัตโนมัติ'],
    'Automate hiring and people operations end-to-end, from job posts to attendance, with a clear HR dashboard.': [
      'ဝန်ထမ်းခေါ်ယူမှုမှ ရုံးတက်မှတ်တမ်းအထိ HR လုပ်ငန်းစဉ်အားလုံးကို ရှင်းလင်းသော HR Dashboard ဖြင့် အလိုလိုလည်ပတ်စေခြင်း။',
      'ทำระบบ HR อัตโนมัติครบวงจร ตั้งแต่รับสมัครงานจนถึงลงเวลาทำงาน พร้อมแดชบอร์ด HR ที่ชัดเจน'
    ],
    'HR Automation': ['HR Automation', 'ระบบ HR อัตโนมัติ'],
    'Recruitment Workflow': ['ဝန်ထမ်းခေါ်ယူရေး Workflow', 'เวิร์กโฟลว์รับสมัครงาน'],
    'Employee Management': ['ဝန်ထမ်းစီမံခန့်ခွဲမှု', 'จัดการพนักงาน'],
    'Interview Scheduling': ['အင်တာဗျူး ချိန်းဆိုမှု', 'นัดสัมภาษณ์อัตโนมัติ'],
    'Attendance & Reporting': ['ရုံးတက်မှတ်တမ်းနှင့် အစီရင်ခံစာ', 'การลงเวลาและรายงาน'],
    'HR Dashboard': ['HR Dashboard', 'แดชบอร์ด HR'],
    'Sales & Marketing Automation': ['အရောင်းနှင့် မားကတ်တင်း Automation', 'ระบบขายและการตลาดอัตโนมัติ'],
    'Capture, nurture and follow up with every lead automatically across your channels and CRM.': [
      'Channel အားလုံးနှင့် CRM မှ Lead တိုင်းကို အလိုလို ဖမ်းယူပြီး Follow-up လုပ်ပေးခြင်း။',
      'เก็บ ดูแล และติดตามลีดทุกรายโดยอัตโนมัติทุกช่องทางและใน CRM'
    ],
    'Facebook Auto Reply': ['Facebook အလိုလိုစာပြန်စနစ်', 'ตอบกลับ Facebook อัตโนมัติ'],
    'Social Media Automation': ['Social Media Automation', 'โซเชียลมีเดียอัตโนมัติ'],
    'Lead Management': ['Lead စီမံခန့်ခွဲမှု', 'จัดการลีด'],
    'Follow-up Automation': ['Follow-up Automation', 'ติดตามผลอัตโนมัติ'],
    'Marketing Pipelines': ['Marketing Pipeline များ', 'ไปป์ไลน์การตลาด'],
    'Communication Integration': ['ဆက်သွယ်ရေးစနစ် ချိတ်ဆက်မှု', 'เชื่อมต่อช่องทางการสื่อสาร'],
    'Bring all your messaging into one place so no customer message is ever missed.': [
      'ဖောက်သည်မက်ဆေ့ချ် တစ်စောင်မှ မလွတ်စေရန် ဆက်သွယ်ရေး Channel အားလုံးကို တစ်နေရာတည်း စုစည်းပေးခြင်း။',
      'รวมทุกข้อความไว้ในที่เดียว เพื่อให้ไม่พลาดการติดต่อจากลูกค้าแม้แต่ข้อความเดียว'
    ],
    'WhatsApp Integration': ['WhatsApp ချိတ်ဆက်မှု', 'เชื่อมต่อ WhatsApp'],
    'Viber Integration': ['Viber ချိတ်ဆက်မှု', 'เชื่อมต่อ Viber'],
    'Line Integration': ['Line ချိတ်ဆက်မှု', 'เชื่อมต่อ LINE'],
    'Omnichannel Messaging': ['Omnichannel မက်ဆေ့ချ်စနစ်', 'ระบบข้อความทุกช่องทาง'],
    'Data & Analytics': ['ဒေတာနှင့် ခွဲခြမ်းစိတ်ဖြာမှု', 'ข้อมูลและการวิเคราะห์'],
    'See your whole business at a glance with live dashboards and automated reports.': [
      'Live Dashboard နှင့် အလိုလိုထွက်သော အစီရင်ခံစာများဖြင့် လုပ်ငန်းတစ်ခုလုံးကို တစ်ချက်တည်း ကြည့်ရှုနိုင်ခြင်း။',
      'มองเห็นภาพรวมทั้งธุรกิจได้ทันทีด้วยแดชบอร์ดเรียลไทม์และรายงานอัตโนมัติ'
    ],
    'Data Dashboard': ['ဒေတာ Dashboard', 'แดชบอร์ดข้อมูล'],
    'KPI Monitoring': ['KPI စောင့်ကြည့်စစ်ဆေးမှု', 'ติดตาม KPI'],
    'Reporting Systems': ['အစီရင်ခံစာ စနစ်များ', 'ระบบรายงานอัตโนมัติ'],
    'Business Intelligence': ['Business Intelligence', 'ระบบวิเคราะห์ธุรกิจ (BI)'],
    "When off-the-shelf isn't enough, we build custom web systems and platforms tailored to your business.": [
      'အသင့်သုံးစနစ်များ မလုံလောက်သည့်အခါ သင့်လုပ်ငန်းအတွက် သီးသန့် Custom Web System နှင့် Platform များ တည်ဆောက်ပေးပါသည်။',
      'เมื่อซอฟต์แวร์สำเร็จรูปไม่ตอบโจทย์ เราพัฒนาระบบเว็บและแพลตฟอร์มเฉพาะทางให้เหมาะกับธุรกิจคุณ'
    ],
    'Custom Web Systems': ['Custom Web စနစ်များ', 'ระบบเว็บเฉพาะทาง'],
    'Internal Portals': ['အတွင်းပိုင်း Portal များ', 'พอร์ทัลภายในองค์กร'],
    'Business Platforms': ['လုပ်ငန်း Platform များ', 'แพลตฟอร์มธุรกิจ'],
    'Custom Dashboards': ['Custom Dashboard များ', 'แดชบอร์ดแบบกำหนดเอง'],

    /* Industries Page */
    'Industries we serve': ['ကျွန်ုပ်တို့ ဝန်ဆောင်မှုပေးနေသော လုပ်ငန်းကဏ္ဍများ', 'อุตสาหกรรมที่เราให้บริการ'],
    "Wherever there is repetitive work, there is something we can automate. Here's how AI AUTONO helps across sectors.": [
      'ထပ်တလဲလဲ လုပ်နေရသော အလုပ်ရှိသည့် နေရာတိုင်းတွင် Automation လုပ်နိုင်ပါသည်။ AI AUTONO က ကဏ္ဍအသီးသီးကို ဘယ်လိုကူညီပေးနေလဲ ကြည့်ရှုပါ။',
      'ที่ไหนมีงานซ้ำซ้อน ที่นั่นทำระบบอัตโนมัติได้ นี่คือวิธีที่ AI AUTONO ช่วยธุรกิจในแต่ละอุตสาหกรรม'
    ],
    'Restaurants & Food': ['စားသောက်ဆိုင်နှင့် အစားအသောက်', 'ร้านอาหารและอาหาร'],
    'Automated orders, reservations and 24/7 answers to customer questions.': [
      'အော်ဒါလက်ခံခြင်း၊ ဘွတ်ကင်နှင့် ၂၄/၇ ဖောက်သည်မေးခွန်းများ အလိုလိုဖြေကြားခြင်း။',
      'รับออเดอร์ จองโต๊ะ และตอบคำถามลูกค้าอัตโนมัติตลอด 24 ชั่วโมง'
    ],
    'Retail & E-commerce': ['လက်လီနှင့် E-commerce', 'ค้าปลีกและอีคอมเมิร์ซ'],
    'Order updates, support replies and follow-ups that run on their own.': [
      'အော်ဒါအခြေအနေ အသိပေးခြင်း၊ ဖောက်သည်ဝန်ဆောင်မှုနှင့် Follow-up များ အလိုလိုလုပ်ဆောင်ခြင်း။',
      'อัปเดตออเดอร์ ตอบแชทซัพพอร์ต และติดตามลูกค้าโดยอัตโนมัติ'
    ],
    'HR & Recruitment': ['HR နှင့် ဝန်ထမ်းခေါ်ယူရေး', 'HR และการสรรหาบุคลากร'],
    'Screen applicants, schedule interviews and track attendance automatically.': [
      'လျှောက်ထားသူ စစ်ထုတ်ခြင်း၊ အင်တာဗျူးချိန်းခြင်းနှင့် ရုံးတက်မှတ်တမ်းများ အလိုလိုလုပ်ဆောင်ခြင်း။',
      'คัดกรองผู้สมัคร นัดสัมภาษณ์ และติดตามเวลาเข้างานอัตโนมัติ'
    ],
    'Hospitality': ['ဟိုတယ်နှင့် ခရီးသွားလုပ်ငန်း', 'โรงแรมและการท่องเที่ยว'],
    'Booking enquiries, guest messaging and review follow-ups handled by AI.': [
      'ဘွတ်ကင်မေးမြန်းချက်၊ ဧည့်သည်စာပြန်ခြင်းနှင့် Review Follow-up များကို AI ဖြင့် ကိုင်တွယ်ခြင်း။',
      'จัดการคำถามการจอง แชทแขก และติดตามรีวิวด้วย AI'
    ],
    'Logistics': ['သယ်ယူပို့ဆောင်ရေးနှင့် Logistics', 'โลจิสติกส์และการขนส่ง'],
    'Status updates, dispatch alerts and reporting without the spreadsheets.': [
      'Spreadsheet မလိုဘဲ ပို့ဆောင်မှုအခြေအနေ၊ Dispatch Alert နှင့် အစီရင်ခံစာများ ထုတ်ပေးခြင်း။',
      'อัปเดตสถานะ แจ้งเตือนการจัดส่ง และทำรายงานโดยไม่ต้องใช้สเปรดชีต'
    ],
    'Healthcare': ['ကျန်းမာရေးနှင့် ဆေးခန်းများ', 'สุขภาพและคลินิก'],
    'Appointment reminders, intake forms and front-desk Q&A automation.': [
      'ရက်ချိန်းသတိပေးချက်၊ လူနာမှတ်တမ်းဖောင်နှင့် Front-desk မေးခွန်းဖြေကြားမှု Automation။',
      'แจ้งเตือนนัดหมาย แบบฟอร์มรับผู้ป่วย และตอบคำถามหน้าเคาน์เตอร์อัตโนมัติ'
    ],
    'Agencies': ['အေဂျင်စီများ', 'เอเจนซี่'],
    'Client onboarding, reporting and internal workflows in one place.': [
      'ဖောက်သည် Onboarding၊ အစီရင်ခံစာနှင့် အတွင်းပိုင်း Workflow များကို တစ်နေရာတည်း စုစည်းခြင်း။',
      'รวมการรับลูกค้าใหม่ การทำรายงาน และเวิร์กโฟลว์ภายในไว้ในที่เดียว'
    ],
    'Education': ['ပညာရေးနှင့် သင်တန်းကျောင်းများ', 'การศึกษาและสถาบัน'],
    'Enrolment enquiries, reminders and student support automation.': [
      'ကျောင်းအပ်မေးမြန်းချက်၊ သတိပေးချက်နှင့် ကျောင်းသားဝန်ဆောင်မှု Automation။',
      'ตอบคำถามสมัครเรียน แจ้งเตือน และดูแลนักเรียนอัตโนมัติ'
    ],
    'SMEs & Startups': ['SME နှင့် Startup များ', 'SME และสตาร์ทอัพ'],
    'Lean automation that lets a small team operate like a big one.': [
      'အဖွဲ့ငယ်လေးတစ်ခုကို ကုမ္ပဏီကြီးတစ်ခုလို လည်ပတ်နိုင်စေမည့် ထိရောက်သော Automation။',
      'ระบบอัตโนมัติที่ช่วยให้ทีมขนาดเล็กทำงานได้อย่างมีประสิทธิภาพเหมือนองค์กรใหญ่'
    ],
    'Corporate Teams': ['ကုမ္ပဏီကြီး အဖွဲ့အစည်းများ', 'องค์กรขนาดใหญ่'],
    'Internal portals, approvals and dashboards for larger operations.': [
      'လုပ်ငန်းကြီးများအတွက် အတွင်းပိုင်း Portal၊ ခွင့်ပြုချက်စနစ်နှင့် Dashboard များ။',
      'พอร์ทัลภายใน ระบบอนุมัติ และแดชบอร์ดสำหรับการดำเนินงานขนาดใหญ่'
    ],
    "Don't see your industry?": ['သင့်လုပ်ငန်းကဏ္ဍ မပါသေးဘူးလား?', 'ไม่พบอุตสาหกรรมของคุณใช่ไหม?'],
    "If your business has repetitive tasks, we can automate them. Let's talk about your specific needs.": [
      'သင့်လုပ်ငန်းမှာ ထပ်တလဲလဲလုပ်ရတဲ့ အလုပ်တွေရှိရင် ကျွန်ုပ်တို့ Automate လုပ်ပေးနိုင်ပါတယ်။ သင့်လိုအပ်ချက်ကို ဆွေးနွေးကြည့်ပါ။',
      'หากธุรกิจของคุณมีงานซ้ำซ้อน เราสามารถทำให้เป็นอัตโนมัติได้ มาพูดคุยความต้องการเฉพาะของคุณกัน'
    ],

    /* Portfolio Page */
    'Our work': ['ကျွန်ုပ်တို့၏ လုပ်ဆောင်ချက်များ', 'ผลงานของเรา'],
    'Case studies & results': ['လက်တွေ့ Case Study များနှင့် ရလဒ်များ', 'กรณีศึกษาและผลลัพธ์จริง'],
    "Real-world examples of automation in action. (Sample case studies — we'll replace them with your completed projects.)": [
      'လက်တွေ့ အသုံးချနေသော Automation စနစ်များ၏ ဥပမာများ။',
      'ตัวอย่างการใช้งานระบบอัตโนมัติจริงในธุรกิจ'
    ],
    'All': ['အားလုံး', 'ทั้งหมด'],
    'Sales & Marketing': ['အရောင်းနှင့် မားကတ်တင်း', 'การขายและการตลาด'],
    'HR & Ops': ['HR နှင့် လုပ်ငန်းလည်ပတ်မှု', 'HR และปฏิบัติการ'],
    'Food': ['အစားအသောက်', 'อาหาร'],
    'Retail': ['လက်လီ', 'ค้าปลีก'],
    'Analytics': ['ဒေတာခွဲခြမ်းစိတ်ဖြာမှု', 'การวิเคราะห์'],
    'Busy Boss Diet — HR Automation System': ['Busy Boss Diet — HR Automation စနစ်', 'Busy Boss Diet — ระบบ HR อัตโนมัติ'],
    'Before:': ['ယခင်အခြေအနေ:', 'ก่อนใช้ระบบ:'],
    'Tracking attendance manually and handling routine HR workflows created operational overhead and bottlenecks for the team.': [
      'ရုံးတက်မှတ်တမ်းကို လူအားဖြင့် စစ်ဆေးခြင်းနှင့် နေ့စဉ် HR အလုပ်များကြောင့် အဖွဲ့အတွက် အချိန်ကုန်ပြီး လုပ်ငန်းနှောင့်နှေးမှုများ ဖြစ်ပေါ်ခဲ့သည်။',
      'การบันทึกเวลาเข้างานด้วยมือและงาน HR ประจำวันสร้างภาระงานและคอขวดให้ทีม'
    ],
    'How We Helped:': ['ကျွန်ုပ်တို့ ကူညီဖြေရှင်းပေးမှု:', 'สิ่งที่เราช่วยพัฒนา:'],
    'Automated HR attendance tracking and synced workflows with HRM to streamline daily people operations.': [
      'HR ရုံးတက်မှတ်တမ်းကို အလိုလိုစနစ်ဖြင့် ချိတ်ဆက်ပြီး HRM Workflow များနှင့် ပေါင်းစည်းပေးခဲ့သည်။',
      'ทำระบบบันทึกเวลาเข้างานอัตโนมัติและเชื่อมต่อเวิร์กโฟลว์กับระบบ HRM เพื่อให้การบริหารงานบุคคลราบรื่น'
    ],
    'Impact & Advantages:': ['ရရှိခဲ့သော ရလဒ်နှင့် အကျိုးကျေးဇူး:', 'ผลลัพธ์และข้อได้เปรียบ:'],
    'Cuts manual hours spent on attendance tracking, reduces payroll and workflow bottlenecks, and gives leaders cleaner visibility without extra headcount.': [
      'ရုံးတက်မှတ်တမ်း စစ်ဆေးချိန်များကို သိသိသာသာ လျှော့ချပေးပြီး လစာတွက်ချက်မှု နှောင့်နှေးခြင်းမရှိတော့ဘဲ ဝန်ထမ်းထပ်မတိုးဘဲ ခေါင်းဆောင်များ ရှင်းရှင်းလင်းလင်း မြင်တွေ့နိုင်စေသည်။',
      'ลดเวลาทำงานมือในการเช็กเวลาเข้างาน ลดคอขวดงานเงินเดือน และช่วยให้ผู้บริหารเห็นภาพรวมชัดเจนโดยไม่ต้องเพิ่มพนักงาน'
    ],
    'Unlock — Marketing System with AI Automation': ['Unlock — AI Automation ပါဝင်သော Marketing စနစ်', 'Unlock — ระบบการตลาดพร้อม AI อัตโนมัติ'],
    'Managing content, campaign follow-ups, and lead nurturing across channels took significant manual effort and risked slow or inconsistent outreach.': [
      'Channel အသီးသီးတွင် Content၊ Campaign Follow-up နှင့် Lead များကို လူအားဖြင့် စီမံရခြင်းကြောင့် အချိန်ကုန်ပြီး တုံ့ပြန်မှု နှေးကွေးမညီညာမှုများ ဖြစ်ပေါ်နိုင်ခဲ့သည်။',
      'การจัดการคอนเทนต์ การติดตามแคมเปญ และการดูแลลีดข้ามช่องทางด้วยมือใช้เวลามากและเสี่ยงต่อการตอบกลับที่ล่าช้าหรือไม่สม่ำเสมอ'
    ],
    'Set up a structured marketing workflow covering content, publishing, lead capture, and automated follow-ups to keep prospects moving forward.': [
      'Content၊ Post တင်ခြင်း၊ Lead စုဆောင်းခြင်းနှင့် Auto Follow-up များပါဝင်သော စနစ်ကျသည့် Marketing Workflow ကို တည်ဆောက်ပေးခဲ့သည်။',
      'วางระบบเวิร์กโฟลว์การตลาดที่ครอบคลุมคอนเทนต์ การเผยแพร่ การเก็บลีด และการติดตามผลอัตโนมัติ'
    ],
    'Saves team hours on repetitive campaign and follow-up tasks while improving consistency across channels and lead engagement.': [
      'ထပ်တလဲလဲ Campaign နှင့် Follow-up အလုပ်ချိန်များကို သက်သာစေပြီး Channel အားလုံးတွင် တစ်သမတ်တည်း Lead Engagement ပိုမိုကောင်းမွန်စေသည်။',
      'ประหยัดเวลาทีมจากงานแคมเปญและการติดตามซ้ำๆ พร้อมเพิ่มความสม่ำเสมอและการมีส่วนร่วมของลีดทุกช่องทาง'
    ],
    'Sample project': ['နမူနာ ပရောဂျက်', 'โปรเจกต์ตัวอย่าง'],
    'Order & Support Assistant': ['အော်ဒါနှင့် ဖောက်သည်ဝန်ဆောင်မှု လက်ထောက်', 'ผู้ช่วยรับออเดอร์และซัพพอร์ต'],
    'A 24/7 assistant for orders, bookings and FAQs.': ['အော်ဒါ၊ ဘွတ်ကင်နှင့် မေးခွန်းများအတွက် ၂၄/၇ လက်ထောက်။', 'ผู้ช่วยตลอด 24 ชม. สำหรับออเดอร์ การจอง และคำถามพบบ่อย'],
    'Challenge:': ['စိန်ခေါ်မှု:', 'ปัญหาที่พบ:'],
    "Staff couldn't keep up with messages during busy hours.": ['အလုပ်များချိန်တွင် ဝန်ထမ်းများ မက်ဆေ့ချ်များကို မမီနိုင်ခဲ့ပါ။', 'พนักงานตอบข้อความไม่ทันในช่วงเวลาเร่งด่วน'],
    'Solution:': ['ဖြေရှင်းချက်:', 'วิธีแก้ไข:'],
    'AI chatbot handling orders, reservations and common questions.': ['အော်ဒါ၊ ဘွတ်ကင်နှင့် မေးခွန်းများကို ကိုင်တွယ်ပေးသော AI Chatbot။', 'AI แชทบอทดูแลการสั่งซื้อ การจอง และคำถามทั่วไป'],
    'Support & Follow-up Bot': ['Support နှင့် Follow-up Bot', 'บอทซัพพอร์ตและติดตามผล'],
    'Hands-off customer support for an online store.': ['အွန်လိုင်းဆိုင်အတွက် အလိုလိုလည်ပတ်သော ဖောက်သည်ဝန်ဆောင်မှု။', 'ระบบดูแลลูกค้าอัตโนมัติสำหรับร้านค้าออนไลน์'],
    "Repetitive 'where's my order' questions ate up the day.": ['"အော်ဒါဘယ်ရောက်ပြီလဲ" ဆိုတဲ့ ထပ်တလဲလဲမေးခွန်းတွေနဲ့ တစ်နေကုန် အချိန်ကုန်ခဲ့သည်။', 'คำถามซ้ำๆ อย่าง "ออเดอร์ถึงไหนแล้ว" กินเวลาทั้งวัน'],
    'Automated order-status replies and post-purchase follow-ups.': ['အော်ဒါအခြေအနေ အလိုလိုပြန်ဖြေခြင်းနှင့် ဝယ်ယူပြီးနောက် Follow-up စနစ်။', 'ตอบสถานะออเดอร์และติดตามหลังการขายแบบอัตโนมัติ'],
    'Live Operations Dashboard': ['Live Operations Dashboard', 'แดชบอร์ดปฏิบัติการแบบเรียลไทม์'],
    'One screen for the whole business.': ['လုပ်ငန်းတစ်ခုလုံးကို စခရင်တစ်ခုတည်းတွင် ကြည့်ရှုနိုင်ခြင်း။', 'หน้าจอเดียวสำหรับดูภาพรวมทั้งธุรกิจ'],
    'Numbers lived in scattered sheets and were always out of date.': ['ကိန်းဂဏန်းများသည် Sheet အမျိုးမျိုးတွင် ပြန့်ကျဲနေပြီး အမြဲတမ်း နောက်ကျနေခဲ့သည်။', 'ตัวเลขกระจัดกระจายอยู่หลายชีตและไม่เคยอัปเดตล่าสุด'],
    'Automated data pipeline feeding a real-time KPI dashboard.': ['Real-time KPI Dashboard ဆီ ဒေတာအလိုလိုပို့ပေးသော Data Pipeline စနစ်။', 'ระบบดึงข้อมูลอัตโนมัติส่งตรงเข้าแดชบอร์ด KPI แบบเรียลไทม์'],
    'Want results like these?': ['ဒီလိုရလဒ်မျိုး လိုချင်ပါသလား?', 'อยากได้ผลลัพธ์แบบนี้ไหม?'],
    "Let's find the highest-impact automation for your business and build it together.": [
      'သင့်လုပ်ငန်းအတွက် အထိရောက်ဆုံး Automation ကို ရှာဖွေပြီး အတူတကွ တည်ဆောက်ကြရအောင်။',
      'มาร่วมค้นหาและสร้างระบบอัตโนมัติที่สร้างผลลัพธ์สูงสุดให้ธุรกิจของคุณ'
    ],

    /* Team Page */
    'Our team': ['ကျွန်ုပ်တို့၏ အဖွဲ့', 'ทีมงานของเรา'],
    'The people behind AI AUTONO': ['AI AUTONO ၏ နောက်ကွယ်မှ အဖွဲ့သားများ', 'ผู้คนเบื้องหลัง AI AUTONO'],
    'A focused team of builders and automation specialists.': ['စနစ်တည်ဆောက်သူများနှင့် Automation ကျွမ်းကျင်ပညာရှင်များ စုစည်းထားသော အဖွဲ့။', 'ทีมนักพัฒนาและผู้เชี่ยวชาญด้านระบบอัตโนมัติที่มุ่งมั่น'],
    'Founding Chairman': ['တည်ထောင်သူ ဥက္ကဋ္ဌ (Founding Chairman)', 'ประธานผู้ก่อตั้ง (Founding Chairman)'],
    'CEO & Co-Founder': ['CEO နှင့် ပူးတွဲတည်ထောင်သူ', 'ซีอีโอและผู้ร่วมก่อตั้ง'],
    'Assistant General Manager': ['လက်ထောက် အထွေထွေမန်နေဂျာ', 'ผู้ช่วยผู้จัดการทั่วไป'],
    'Business Development Supervisor': ['လုပ်ငန်းဖွံ့ဖြိုးတိုးတက်ရေး ကြီးကြပ်သူ', 'หัวหน้าฝ่ายพัฒนาธุรกิจ'],
    'Want to work with us?': ['ကျွန်ုပ်တို့နှင့် လက်တွဲလုပ်ကိုင်လိုပါသလား?', 'อยากร่วมงานกับเราไหม?'],
    "Whether you're a client or a future teammate, we'd love to hear from you.": [
      'ဖောက်သည်ဖြစ်စေ၊ အနာဂတ် အဖွဲ့သားဖြစ်စေ ဆက်သွယ်ပြောဆိုရန် ကြိုဆိုပါသည်။',
      'ไม่ว่าคุณจะเป็นลูกค้าหรือว่าที่เพื่อนร่วมทีม เรายินดีรับฟังคุณเสมอ'
    ],

    /* About Page */
    'We help SMEs run on automation': ['SME လုပ်ငန်းများ Automation ဖြင့် လည်ပတ်နိုင်ရန် ကူညီပေးသည်', 'เราช่วยธุรกิจ SME ขับเคลื่อนด้วยระบบอัตโนมัติ'],
    'AI Autono exists to help businesses to save time, reduce costs, improve productivity, and scale without increasing headcount by building practical AI and ERP automation systems.': [
      'AI Autono သည် လက်တွေ့အသုံးဝင်သော AI နှင့် ERP Automation စနစ်များ တည်ဆောက်ပေးခြင်းဖြင့် လုပ်ငန်းများ အချိန်သက်သာစေရန်၊ ကုန်ကျစရိတ်လျှော့ချရန်၊ စွမ်းဆောင်ရည်မြှင့်တင်ရန်နှင့် ဝန်ထမ်းထပ်မတိုးဘဲ တိုးချဲ့နိုင်ရန် ရပ်တည်နေပါသည်။',
      'AI Autono ก่อตั้งขึ้นเพื่อช่วยให้ธุรกิจประหยัดเวลา ลดต้นทุน เพิ่มประสิทธิภาพ และขยายธุรกิจโดยไม่ต้องเพิ่มจำนวนพนักงาน ด้วยการสร้างระบบ AI และ ERP อัตโนมัติที่ใช้งานได้จริง'
    ],
    'Our mission': ['ကျွန်ုပ်တို့၏ ရည်မှန်းချက် (Mission)', 'พันธกิจของเรา'],
    'The mission of AI Autono is simple: to help SMEs transform from owner-dependent businesses into system-driven businesses powered by AI and automation. Start your 45-day free trial today and experience a smarter way to run your operations.': [
      'AI Autono ၏ ရည်မှန်းချက်မှာ ရိုးရှင်းပါသည် — SME လုပ်ငန်းများကို လုပ်ငန်းရှင်အပေါ် မှီခိုနေရသော လုပ်ငန်းမှ AI နှင့် Automation ဖြင့် စနစ်တကျလည်ပတ်သော လုပ်ငန်းများအဖြစ် ပြောင်းလဲပေးရန်ဖြစ်သည်။ ယနေ့ပဲ ၄၅ ရက် အခမဲ့စမ်းသပ်မှု စတင်လိုက်ပါ။',
      'พันธกิจของ AI Autono เรียบง่าย: ช่วยให้ SME เปลี่ยนจากธุรกิจที่พึ่งพาเจ้าของ มาเป็นธุรกิจที่ขับเคลื่อนด้วยระบบ AI และอัตโนมัติ เริ่มทดลองใช้ฟรี 45 วันวันนี้ เพื่อสัมผัสวิธีบริหารงานที่ฉลาดกว่า'
    ],
    'Our vision': ['ကျွန်ုပ်တို့၏ မျှော်မှန်းချက် (Vision)', 'วิสัยทัศน์ของเรา'],
    'To become a leading AI Workflow automation company across Myanmar and Thailand region, and expand into the global market.': [
      'မြန်မာနှင့် ထိုင်းနိုင်ငံဒေသတွင်းတွင် ဦးဆောင် AI Workflow Automation ကုမ္ပဏီတစ်ခု ဖြစ်လာစေရန်နှင့် ကမ္ဘာ့ဈေးကွက်သို့ တိုးချဲ့သွားရန်။',
      'ก้าวขึ้นเป็นบริษัทชั้นนำด้าน AI Workflow Automation ในภูมิภาคเมียนมาและไทย และขยายสู่ตลาดโลก'
    ],
    'Our values': ['ကျွန်ုပ်တို့၏ တန်ဖိုးထားမှုများ', 'ค่านิยมของเรา'],
    'What we stand for': ['ကျွန်ုပ်တို့ လက်ကိုင်ထားသော စံနှုန်းများ', 'หลักการที่เรายึดมั่น'],
    'Clarity': ['ရှင်းလင်းပြတ်သားမှု', 'ความชัดเจน'],
    "We explain everything in plain language and show you exactly what we're building.": [
      'အရာအားလုံးကို နားလည်လွယ်သော စကားလုံးများဖြင့် ရှင်းပြပြီး ဘာတည်ဆောက်နေလဲ တိတိကျကျ ပြသပေးပါသည်။',
      'เราอธิบายทุกอย่างด้วยภาษาที่เข้าใจง่าย และแสดงให้เห็นชัดเจนว่าเรากำลังสร้างอะไร'
    ],
    'Reliability': ['ယုံကြည်စိတ်ချရမှု', 'ความเชื่อถือได้'],
    'Systems that just work — with monitoring, alerts and ongoing support.': [
      'စောင့်ကြည့်စစ်ဆေးမှု၊ သတိပေးချက်နှင့် စဉ်ဆက်မပြတ် Support ပါဝင်သော တည်ငြိမ်သည့် စနစ်များ။',
      'ระบบที่ทำงานได้จริงอย่างเสถียร พร้อมการมอนิเตอร์ แจ้งเตือน และการดูแลอย่างต่อเนื่อง'
    ],
    'Partnership': ['မိတ်ဖက်ပူးပေါင်းမှု', 'ความเป็นพันธมิตร'],
    'We work alongside you, learning your process before we automate it.': [
      'Automate မလုပ်မီ သင့်လုပ်ငန်းစဉ်ကို နားလည်အောင် အတူတကွ လေ့လာပူးပေါင်းလုပ်ဆောင်ပါသည်။',
      'เราทำงานเคียงข้างคุณ เรียนรู้กระบวนการของคุณก่อนลงมือสร้างระบบอัตโนมัติ'
    ],
    'Results': ['လက်တွေ့ရလဒ်', 'ผลลัพธ์ที่วัดได้'],
    'Every project is measured by the time and money it saves you.': [
      'ပရောဂျက်တိုင်းကို သင့်အတွက် သက်သာစေသော အချိန်နှင့် ငွေပမာဏဖြင့် တိုင်းတာပါသည်။',
      'ทุกโปรเจกต์วัดผลจากเวลาและค่าใช้จ่ายที่ช่วยประหยัดให้คุณได้จริง'
    ],
    'How we work': ['ကျွန်ုပ်တို့ လုပ်ဆောင်ပုံ', 'วิธีการทำงานของเรา'],
    'A simple, proven process': ['ရိုးရှင်းပြီး လက်တွေ့အောင်မြင်သော လုပ်ငန်းစဉ်', 'กระบวนการที่เรียบง่ายและพิสูจน์แล้ว'],
    '1. Discover': ['၁။ လေ့လာဆန်းစစ်ခြင်း', '1. สำรวจและวิเคราะห์'],
    'We learn your business and find the tasks worth automating.': [
      'သင့်လုပ်ငန်းကို လေ့လာပြီး Automate လုပ်သင့်သော အလုပ်များကို ရှာဖွေပေးသည်။',
      'เรียนรู้ธุรกิจของคุณและค้นหางานที่คุ้มค่าในการทำให้เป็นอัตโนมัติ'
    ],
    '2. Design': ['၂။ ဒီဇိုင်းရေးဆွဲခြင်း', '2. ออกแบบระบบ'],
    "We map the workflow and agree exactly what we'll build.": [
      'Workflow ကို ရေးဆွဲပြီး ဘာတည်ဆောက်မလဲ အတိအကျ သဘောတူညီချက် ယူသည်။',
      'วางผังเวิร์กโฟลว์และตกลงรายละเอียดสิ่งที่จะสร้างให้ชัดเจน'
    ],
    '3. Build': ['၃။ တည်ဆောက်ခြင်း', '3. พัฒนาและทดสอบ'],
    'We implement, test and refine the automation with you.': [
      'သင်နှင့်အတူ Automation စနစ်ကို တည်ဆောက်၊ စမ်းသပ်ပြီး အကောင်းဆုံးဖြစ်အောင် ညှိပေးသည်။',
      'ลงมือพัฒนา ทดสอบ และปรับแต่งระบบอัตโนมัติร่วมกับคุณ'
    ],
    '4. Support': ['၄။ ဆက်လက်ပံ့ပိုးခြင်း', '4. ดูแลและสนับสนุน'],
    'We monitor, maintain and improve it over time. Your team can run it day to day with ease—backed by our support and SLA options whenever you want to scale.': [
      'စနစ်ကို စဉ်ဆက်မပြတ် စောင့်ကြည့်ထိန်းသိမ်းပြီး တိုးတက်အောင် ပြုလုပ်ပေးသည်။ သင့်အဖွဲ့က နေ့စဉ် အလွယ်တကူ အသုံးပြုနိုင်ပြီး တိုးချဲ့လိုသည့်အခါတိုင်း Support နှင့် SLA ရွေးချယ်စရာများဖြင့် ပံ့ပိုးပေးပါသည်။',
      'เราติดตาม ดูแลรักษา และพัฒนาอย่างต่อเนื่อง ทีมของคุณใช้งานประจำวันได้ง่าย พร้อมตัวเลือก Support และ SLA เมื่อคุณต้องการขยายระบบ'
    ],
    'Technologies we use': ['ကျွန်ုပ်တို့ အသုံးပြုသော နည်းပညာများ', 'เทคโนโลยีที่เราใช้'],
    "Let's build something that runs itself": ['အလိုလိုလည်ပတ်နိုင်မည့် စနစ်တစ်ခု အတူတည်ဆောက်ကြရအောင်', 'มาสร้างระบบที่ทำงานได้ด้วยตัวเองกันเถอะ'],
    'These AI and ERP solutions are designed specifically to help businesses to build scalable, efficient, and sustainable businesses. You can explore our live systems today—starting with a 45-day free trial.': [
      'ဤ AI နှင့် ERP စနစ်များသည် လုပ်ငန်းများ ပိုမိုထိရောက်၊ ရေရှည်တည်တံ့ပြီး တိုးချဲ့နိုင်စေရန် အထူးဒီဇိုင်းထုတ်ထားပါသည်။ ယနေ့ပဲ ၄၅ ရက် အခမဲ့စမ်းသပ်မှုဖြင့် Live စနစ်များကို စမ်းသပ်ကြည့်ရှုနိုင်ပါသည်။',
      'โซลูชัน AI และ ERP เหล่านี้ออกแบบมาโดยเฉพาะเพื่อช่วยให้ธุรกิจเติบโตอย่างมีประสิทธิภาพและยั่งยืน คุณสามารถทดลองระบบจริงได้วันนี้ เริ่มต้นฟรี 45 วัน'
    ],

    /* Contact Page */
    'Get started': ['စတင်လိုက်ပါ', 'เริ่มต้นใช้งาน'],
    'Your name': ['သင့်အမည်', 'ชื่อของคุณ'],
    'Email': ['အီးမေးလ်', 'อีเมล'],
    'Business name': ['လုပ်ငန်းအမည်', 'ชื่อธุรกิจ'],
    'What do you need?': ['ဘာဝန်ဆောင်မှု လိုအပ်ပါသလဲ?', 'คุณต้องการบริการด้านใด?'],
    '45-Day Free Trial (AI & ERP)': ['၄၅ ရက် အခမဲ့စမ်းသပ်မှု (AI & ERP)', 'ทดลองใช้ฟรี 45 วัน (AI & ERP)'],
    'Free Business Automation Audit': ['အခမဲ့ လုပ်ငန်း Automation စစ်ဆေးမှု', 'ตรวจประเมินระบบอัตโนมัติฟรี'],
    'Packages A / B / C Inquiry': ['ပက်ကေ့ချ် A / B / C စုံစမ်းမေးမြန်းရန်', 'สอบถามแพ็กเกจ A / B / C'],
    'AI Solutions (chatbot, sales agent)': ['AI ဝန်ဆောင်မှုများ (Chatbot, Sales Agent)', 'โซลูชัน AI (แชทบอท, ตัวแทนขาย)'],
    'Business Automation (workflows)': ['လုပ်ငန်း Automation (Workflows)', 'ระบบธุรกิจอัตโนมัติ (เวิร์กโฟลว์)'],
    'Not sure yet': ['မသေချာသေးပါ', 'ยังไม่แน่ใจ'],
    'Tell us about your biggest time-waster': ['သင့်လုပ်ငန်းမှာ အချိန်အကုန်ဆုံး အလုပ်အကြောင်း ပြောပြပေးပါ', 'บอกเราเกี่ยวกับงานที่กินเวลาคุณมากที่สุด'],
    'Send inquiry': ['မေးမြန်းချက် ပေးပို့ရန်', 'ส่งข้อมูลติดต่อ'],
    'Thank you!': ['ကျေးဇူးတင်ပါသည်!', 'ขอบคุณครับ/ค่ะ!'],
    "Your inquiry has been received. We'll get back to you shortly.": [
      'သင့်မေးမြန်းချက်ကို လက်ခံရရှိပါပြီ။ မကြာမီ ပြန်လည်ဆက်သွယ်ပေးပါမည်။',
      'เราได้รับข้อมูลของคุณเรียบร้อยแล้ว จะติดต่อกลับโดยเร็วที่สุด'
    ],
    'WhatsApp / Viber / Line': ['WhatsApp / Viber / Line', 'WhatsApp / Viber / Line'],
    'Available on request': ['တောင်းဆိုပါက ဆက်သွယ်နိုင်သည်', 'พร้อมให้บริการเมื่อแจ้งความประสงค์'],
    'Free 30-min consultation': ['မိနစ် ၃၀ အခမဲ့ တိုင်ပင်ဆွေးနွေးမှု', 'ปรึกษาฟรี 30 นาที'],
    'Response time': ['ပြန်လည်ဖြေကြားချိန်', 'เวลาตอบกลับ'],
    'Usually within 24 hours': ['ပုံမှန်အားဖြင့် ၂၄ နာရီအတွင်း', 'โดยปกติภายใน 24 ชั่วโมง'],
    'Based in Thailand · working with SMEs worldwide': [
      'ထိုင်းနိုင်ငံအခြေစိုက် · ကမ္ဘာတစ်ဝှမ်းရှိ SME လုပ်ငန်းများနှင့် လက်တွဲလုပ်ဆောင်သည်',
      'ตั้งอยู่ในประเทศไทย · ให้บริการธุรกิจ SME ทั่วโลก'
    ],

    /* FAQ */
    'FAQ': ['မေးလေ့ရှိသော မေးခွန်းများ', 'คำถามที่พบบ่อย'],
    'Questions, answered': ['သိလိုသော မေးခွန်းများ၏ အဖြေများ', 'คำตอบสำหรับทุกคำถาม'],
    'How quickly can you build an automation?': ['Automation စနစ်တစ်ခု တည်ဆောက်ဖို့ ဘယ်လောက်ကြာလဲ?', 'ใช้เวลาสร้างระบบอัตโนมัตินานแค่ไหน?'],
    'Most first automations launch within 1–3 weeks, depending on complexity. We start with your highest-impact task so you see results fast.': [
      'ပထမဆုံး Automation အများစုကို ရှုပ်ထွေးမှုအပေါ်မူတည်၍ ၁–၃ ပတ်အတွင်း စတင်အသုံးပြုနိုင်ပါသည်။ ရလဒ်အမြန်ဆုံးမြင်ရစေရန် အထိရောက်ဆုံးအလုပ်မှ စတင်ပေးပါသည်။',
      'ระบบอัตโนมัติแรกส่วนใหญ่พร้อมใช้งานภายใน 1–3 สัปดาห์ ขึ้นอยู่กับความซับซ้อน โดยเราเริ่มจากงานที่สร้างผลลัพธ์ได้เร็วที่สุด'
    ],
    'Do I need any technical knowledge?': ['နည်းပညာပိုင်း ကျွမ်းကျင်ဖို့ လိုအပ်ပါသလား?', 'จำเป็นต้องมีความรู้ด้านเทคนิคไหม?'],
    'Not at all. We handle the building and explain everything in plain language — you just tell us your process.': [
      'လုံးဝမလိုအပ်ပါ။ တည်ဆောက်မှုအားလုံးကို ကျွန်ုပ်တို့ တာဝန်ယူပြီး နားလည်လွယ်အောင် ရှင်းပြပေးပါမည် — သင့်လုပ်ငန်းစဉ်ကိုသာ ပြောပြပေးရုံပါပဲ။',
      'ไม่จำเป็นเลยครับ เราดูแลการพัฒนาทั้งหมดและอธิบายด้วยภาษาที่เข้าใจง่าย คุณเพียงแค่บอกกระบวนการทำงานของคุณ'
    ],
    'Will it work with the tools I already use?': ['လက်ရှိသုံးနေတဲ့ Tool တွေနဲ့ ချိတ်သုံးလို့ရလား?', 'ใช้งานร่วมกับเครื่องมือที่มีอยู่แล้วได้ไหม?'],
    'Yes — we connect to tools like Facebook, WhatsApp, Google Sheets, Telegram, your CRM and more via n8n and APIs.': [
      'ရပါသည် — Facebook, WhatsApp, Google Sheets, Telegram နှင့် သင့် CRM စနစ်များကို n8n နှင့် API များဖြင့် ချိတ်ဆက်ပေးနိုင်ပါသည်။',
      'ได้ครับ — เราเชื่อมต่อกับ Facebook, WhatsApp, Google Sheets, Telegram, CRM ของคุณและอื่นๆ ผ่าน n8n และ API'
    ],
    'Is my data safe?': ['ကျွန်ုပ်၏ ဒေတာများ လုံခြုံပါသလား?', 'ข้อมูลของฉันปลอดภัยหรือไม่?'],
    'We follow security best practices, keep your credentials private, and only connect the systems you approve.': [
      'လုံခြုံရေးစံနှုန်းများအတိုင်း လိုက်နာဆောင်ရွက်ပြီး သင့်အချက်အလက်များကို လျှို့ဝှက်ထားကာ သင်ခွင့်ပြုသည့် စနစ်များကိုသာ ချိတ်ဆက်ပါသည်။',
      'เราปฏิบัติตามมาตรฐานความปลอดภัย เก็บข้อมูลรับรองเป็นความลับ และเชื่อมต่อเฉพาะระบบที่คุณอนุญาตเท่านั้น'
    ],
    "What if I'm not sure what to automate?": ['ဘာကို Automate လုပ်ရမှန်း မသေချာရင် ဘယ်လိုလုပ်မလဲ?', 'ถ้ายังไม่แน่ใจว่าควรทำส่วนไหนอัตโนมัติก่อนล่ะ?'],
    "That's exactly what the free consultation is for — we'll find your biggest time-wasters and recommend where to start.": [
      'အဲ့ဒါအတွက်ပဲ အခမဲ့တိုင်ပင်ဆွေးနွေးမှု ပေးထားတာပါ — သင့်လုပ်ငန်းမှာ အချိန်အကုန်ဆုံးနေရာတွေကို ရှာဖွေပြီး ဘယ်ကစသင့်လဲ အကြံပြုပေးပါမည်။',
      'นั่นคือเหตุผลที่เรามีบริการปรึกษาฟรี — เราจะช่วยค้นหาจุดที่กินเวลามากที่สุดและแนะนำจุดเริ่มต้นที่คุ้มค่าที่สุดให้คุณ'
    ],

    /* Articles & Videos Pages */
    'Articles & Insights': ['ဆောင်းပါးများနှင့် အတွေးအမြင်များ', 'บทความและมุมมองเชิงลึก'],
    'Practical guides on AI, business automation, and building system-driven SMEs.': [
      'AI၊ လုပ်ငန်း Automation နှင့် စနစ်တကျလည်ပတ်သော SME တည်ဆောက်ခြင်းဆိုင်ရာ လက်တွေ့လမ်းညွှန်များ။',
      'คู่มือปฏิบัติจริงด้าน AI ระบบอัตโนมัติ และการสร้างธุรกิจ SME ที่ขับเคลื่อนด้วยระบบ'
    ],
    'Videos & Updates': ['ဗီဒီယိုများနှင့် အပ်ဒိတ်များ', 'วิดีโอและอัปเดตล่าสุด'],
    'Short-form automation walkthroughs, SME tips, and updates from AI AUTONO (': [
      'AI AUTONO ၏ Automation လမ်းညွှန်ဗီဒီယိုတိုများ၊ SME အကြံပြုချက်များနှင့် အပ်ဒိတ်များ (',
      'วิดีโอแนะนำระบบอัตโนมัติ เคล็ดลับ SME และอัปเดตจาก AI AUTONO ('
    ],
    'Watch on Facebook': ['Facebook တွင် ကြည့်ရှုရန်', 'ดูบน Facebook']
  };

  /* Placeholder translations */
  var PLACEHOLDERS = {
    'Your email': ['သင့်အီးမေးလ်', 'อีเมลของคุณ'],
    'Type a message...': ['မက်ဆေ့ချ် ရိုက်ထည့်ပါ...', 'พิมพ์ข้อความ...'],
    'Jane Doe': ['ကျော်ကျော်', 'สมชาย ใจดี'],
    'jane@business.com': ['name@business.com', 'name@business.com'],
    'Your company': ['သင့်ကုမ္ပဏီအမည်', 'ชื่อบริษัทของคุณ'],
    'e.g. We spend hours every day replying to the same questions on Facebook...': [
      'ဥပမာ — နေ့တိုင်း Facebook မက်ဆေ့ချ်တွေ ပြန်ဖြေရတာ အချိန်အများကြီးကုန်နေပါတယ်...',
      'เช่น เราใช้เวลาหลายชั่วโมงทุกวันในการตอบคำถามซ้ำๆ บน Facebook...'
    ]
  };

  function norm(s) {
    return (s || '').replace(/\s+/g, ' ').trim();
  }

  function getStoredLang() {
    try {
      var v = localStorage.getItem(LANG_KEY);
      if (v === 'en' || v === 'my' || v === 'th') return v;
    } catch (e) { }
    return 'en';
  }

  function saveLang(lang) {
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { }
  }

  function translateString(enText, lang) {
    if (lang === 'en') return enText;
    var key = norm(enText);
    var pair = DICT[key];
    if (!pair) return enText;
    var idx = lang === 'my' ? 0 : 1;
    var translated = pair[idx];
    if (!translated) return enText;
    /* Preserve leading/trailing whitespace */
    var lead = (enText.match(/^\s*/) || [''])[0];
    var trail = (enText.match(/\s*$/) || [''])[0];
    return lead + translated + trail;
  }

  function shouldSkip(node) {
    var el = node.parentElement;
    while (el) {
      var tag = el.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'SVG') return true;
      if (el.id === 'articlesGrid' || el.id === 'videosGrid' || el.id === 'articleModal' || el.id === 'langSwitch') return true;
      el = el.parentElement;
    }
    return false;
  }

  function applyLanguage(lang) {
    if (lang !== 'en' && lang !== 'my' && lang !== 'th') lang = 'en';
    var root = document.documentElement;
    root.setAttribute('lang', lang);
    root.setAttribute('data-lang', lang);

    /* 1. Translate text nodes losslessly */
    if (document.body) {
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var n;
      while ((n = walker.nextNode())) {
        if (shouldSkip(n)) continue;
        if (typeof n.__i18nOrig === 'undefined') {
          var trimmed = norm(n.nodeValue);
          if (!trimmed || !DICT[trimmed]) continue;
          n.__i18nOrig = n.nodeValue;
        }
        n.nodeValue = translateString(n.__i18nOrig, lang);
      }

      /* 2. Translate input/textarea placeholders */
      document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(function (el) {
        if (typeof el.__i18nPh === 'undefined') {
          el.__i18nPh = el.getAttribute('placeholder') || '';
        }
        if (lang === 'en') {
          el.setAttribute('placeholder', el.__i18nPh);
        } else {
          var p = PLACEHOLDERS[el.__i18nPh];
          if (p) el.setAttribute('placeholder', lang === 'my' ? p[0] : p[1]);
        }
      });
    }

    /* 3. Update language switcher UI */
    var cur = document.getElementById('langCurrent');
    if (cur) cur.textContent = LABELS[lang] || 'EN';
    document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-set-lang') === lang);
    });
  }

  /* Pre-set html data-lang immediately */
  var initialLang = getStoredLang();
  document.documentElement.setAttribute('lang', initialLang);
  document.documentElement.setAttribute('data-lang', initialLang);

  function initSwitcher() {
    var sw = document.getElementById('langSwitch');
    var btn = document.getElementById('langBtn');
    if (sw && btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = sw.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      sw.querySelectorAll('[data-set-lang]').forEach(function (opt) {
        opt.addEventListener('click', function () {
          var next = opt.getAttribute('data-set-lang');
          saveLang(next);
          applyLanguage(next);
          sw.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        });
      });
      document.addEventListener('click', function () {
        sw.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          sw.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    }
    applyLanguage(getStoredLang());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSwitcher);
  } else {
    initSwitcher();
  }

  window.AIAutonoI18n = {
    getLang: getStoredLang,
    setLang: function (l) { saveLang(l); applyLanguage(l); },
    apply: function () { applyLanguage(getStoredLang()); }
  };
})();
