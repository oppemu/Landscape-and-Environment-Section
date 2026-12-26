/* Native PA report using the existing standalone renderer, scoped to this route. */
(function (root) {
  'use strict';
  const mount = root.document.getElementById('pa-download-mount');
  if (!mount || mount.shadowRoot) return;
  const shadow = mount.attachShadow({mode:'open'});
  const style = root.document.createElement('style');
  style.textContent = "\n:host {display:block; width:100%; min-width:0}\n*::before,*::after{box-sizing:border-box}\nh1,h2,h3,p{margin:0} button,input{margin:0; font:inherit}\nbutton:not(:disabled){cursor:pointer} input[type=month]{min-inline-size:0}\nsvg,img{display:block;vertical-align:middle}\n.hidden,[hidden]{display:none!important}\n.block{display:block}.flex{display:flex}.grid{display:grid}.relative{position:relative}.flex-1{flex:1 1 0%}.shrink-0{flex-shrink:0}\n.flex-col{flex-direction:column}.items-center{align-items:center}.justify-center{justify-content:center}.justify-between{justify-content:space-between}\n.w-full{width:100%}.w-4{width:1rem}.h-4{height:1rem}.h-full{height:100%}.h-\\[40px\\]{height:40px}.min-w-\\[240px\\]{min-width:240px}\n.min-h-screen{min-height:100vh}.text-black{color:#000}.text-center{text-align:center}.font-semibold{font-weight:600}.font-bold{font-weight:700}.leading-snug{line-height:1.375}\n.mb-1{margin-bottom:.25rem}.mb-2\\.5{margin-bottom:.625rem}.mt-1{margin-top:.25rem}.mt-2{margin-top:.5rem}.pt-1{padding-top:.25rem}.pr-9{padding-right:2.25rem}\n.gap-1\\.5{gap:.375rem}.gap-2\\.5{gap:.625rem}.gap-3{gap:.75rem}.gap-6{gap:1.5rem}\n.p-3\\.5{padding:.875rem}.py-5{padding-block:1.25rem}.px-2{padding-inline:.5rem}\n.grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}.grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}\n@media(min-width:640px){.sm\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.sm\\:flex-row{flex-direction:row}.sm\\:items-end{align-items:flex-end}.sm\\:w-48{width:12rem}.sm\\:px-5{padding-inline:1.25rem}.sm\\:px-6{padding-inline:1.5rem}.sm\\:py-4{padding-block:1rem}}\n@media(min-width:768px){.md\\:flex-row{flex-direction:row}.md\\:items-end{align-items:flex-end}}\n@media(max-width:639px){.control-panel .min-w-\\[240px\\]{min-width:0}}\n@media print{ :host{background:#fff!important} #sheets-stack{min-height:0} .sheet-container{page:pa-download-paper}.sheet-container:last-child{break-after:auto} }\n:host {\n  --sage-bg: #eef2ed;\n  --sage-card: #f6f8f5;\n  --sage-border: #c7d4c5;\n  --sage-accent: #2e6f40;\n  --sage-accent-hover: #245832;\n  --a4-width: 297mm;\n  --a4-height: 210mm;\n  --font-sarabun-new: 'TH Sarabun New', 'THSarabunNew', 'Sarabun', 'Prompt', sans-serif;\n}\n\n* {\n  box-sizing: border-box;\n  font-family: var(--font-sarabun-new) !important;\n  font-size: 15px;\n  color: #000000;\n}\n\n:host {\n  font-family: var(--font-sarabun-new) !important;\n  font-size: 15px;\n  line-height: 1.38;\n  background-color: var(--sage-bg);\n  color: #000000;\n  margin: 0;\n  padding: 0;\n  -webkit-font-smoothing: antialiased;\n}\n\n.font-heading {\n  font-family: var(--font-sarabun-new) !important;\n  font-size: 15px !important;\n  color: #000000 !important;\n}\n\n/* แผงควบคุมด้านบน กว้างเท่ากระดาษ A4 */\n.control-panel {\n  width: 100%;\n  max-width: var(--a4-width);\n  background-color: var(--sage-card);\n  border: 1px solid var(--sage-border);\n  border-radius: 6px;\n  box-shadow: 0 2px 8px rgba(24, 39, 28, 0.06);\n  color: #000000;\n}\n\n.control-panel label,\n#sheet-sync-status {\n  font-size: 15px !important;\n  color: #000000 !important;\n}\n\n/* ช่องกรอกข้อมูลในแผงควบคุม */\n.sage-input {\n  background-color: #ffffff;\n  border: 1px solid #b8c7b6;\n  border-radius: 4px;\n  padding: 7px 12px;\n  font-size: 15px !important;\n  color: #000000 !important;\n  transition: border-color 0.15s ease, box-shadow 0.15s ease;\n  outline: none;\n}\n\n.sage-input::placeholder {\n  color: #000000 !important;\n  opacity: 0.65;\n}\n\n.sage-input:focus {\n  border-color: var(--sage-accent);\n  box-shadow: 0 0 0 3px rgba(46, 111, 64, 0.15);\n}\n\n/* ปุ่มดึงข้อมูลจากชีทธีมเดียวกับแผงควบคุม */\n.btn-sync-sage {\n  background-color: #ffffff;\n  color: #000000 !important;\n  border: 1px solid #9eb39b;\n  border-radius: 4px;\n  padding: 6px 12px;\n  font-size: 15px !important;\n  font-weight: 600;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background-color 0.15s ease, border-color 0.15s ease;\n}\n\n.btn-sync-sage span,\n.btn-sync-sage svg {\n  color: #000000 !important;\n}\n\n.btn-sync-sage:hover {\n  background-color: #e3ece1;\n  border-color: var(--sage-accent);\n}\n\n/* ปุ่มลูกศรเปิด/ปิดป๊อปอัปรายชื่อ */\n.staff-dropdown-arrow-btn {\n  position: absolute;\n  right: 0;\n  top: 0;\n  bottom: 0;\n  width: 34px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  color: #000000 !important;\n  background: transparent;\n  border: none;\n  cursor: pointer;\n}\n\n.staff-dropdown-arrow-btn:hover {\n  color: var(--sage-accent-hover) !important;\n}\n\n/* ป๊อปอัปรายชื่อ ธีมเดียวกับฟอร์ม */\n.staff-popup-menu {\n  position: absolute;\n  top: calc(100% + 4px);\n  left: 0;\n  right: 0;\n  z-index: 60;\n  max-height: 290px;\n  overflow-y: auto;\n  background-color: var(--sage-card);\n  border: 1px solid var(--sage-border);\n  border-radius: 6px;\n  box-shadow: 0 8px 20px rgba(24, 39, 28, 0.14);\n  padding: 4px;\n}\n\n.staff-popup-item {\n  width: 100%;\n  text-align: left;\n  padding: 7px 12px;\n  border-radius: 4px;\n  font-size: 15px !important;\n  line-height: 1.35;\n  color: #000000 !important;\n  background: transparent;\n  border: none;\n  cursor: pointer;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  transition: background-color 0.12s ease, color 0.12s ease;\n}\n\n.staff-popup-item:hover,\n.staff-popup-item.is-active {\n  background-color: #e3ece1;\n  color: #000000 !important;\n  font-weight: 600;\n}\n\n.staff-popup-item.is-selected {\n  background-color: var(--sage-accent);\n  color: #ffffff !important;\n  font-weight: 600;\n}\n\n.staff-popup-empty {\n  padding: 10px 12px;\n  font-size: 15px !important;\n  color: #000000 !important;\n  text-align: center;\n}\n\n/* ปุ่มพิมพ์ / บันทึกเป็น PDF สีเขียว */\n.btn-print-green {\n  background-color: var(--sage-accent);\n  color: #ffffff !important;\n  border: 1px solid #225430;\n  border-radius: 4px;\n  padding: 6px 14px;\n  font-size: 15px !important;\n  font-weight: 600;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background-color 0.15s ease, transform 0.1s ease;\n}\n\n.btn-print-green span,\n.btn-print-green svg {\n  color: #ffffff !important;\n}\n\n.btn-print-green:hover {\n  background-color: var(--sage-accent-hover);\n}\n\n.btn-print-green:active {\n  transform: translateY(1px);\n}\n\n/* โครงสร้างแผ่นกระดาษ A4 แต่ละแผ่น */\n.sheet-container {\n  width: 100%;\n  max-width: var(--a4-width);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  page-break-after: always;\n  break-after: page;\n}\n\n.sheet-container:last-child {\n  page-break-after: auto;\n  break-after: auto;\n}\n\n.a4-sheet {\n  width: 100%;\n  max-width: var(--a4-width);\n  min-height: var(--a4-height);\n  background-color: #ffffff;\n  color: #000000;\n  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.1), 0 1px 4px rgba(15, 23, 42, 0.06);\n  padding: 10mm 13mm 10mm 13mm;\n  display: flex;\n  flex-direction: column;\n  justify-content: flex-start;\n  position: relative;\n}\n\n@media (max-width: 767px) {\n  .a4-sheet {\n    padding: 14px 12px;\n    min-height: auto;\n  }\n}\n\n/* โลโก้มหาวิทยาลัยมหิดล */\n.mahidol-logo-img {\n  width: 72px;\n  height: 72px;\n  object-fit: contain;\n  display: block;\n}\n\n/* พื้นที่ตารางให้ขยายเต็มความสูงของแต่ละแผ่น A4 */\n.sheet-table-wrap {\n  flex: 1 1 auto;\n  display: flex;\n  flex-direction: column;\n  min-height: 0;\n}\n\n/* หมายเลขหน้ากึ่งกลางด้านล่างของแต่ละแผ่น */\n.sheet-page-number {\n  margin-top: 8px;\n  font-size: 15px !important;\n  font-weight: 500;\n  color: #000000 !important;\n  text-align: center;\n  user-select: none;\n}\n\n/* ตาราง 3 คอลัมน์ เส้นขอบดำคมชัด ขยายเต็มความสูงหน้า */\n.pa-grid-table {\n  width: 100%;\n  height: 100%;\n  flex: 1 1 auto;\n  border-collapse: collapse;\n  table-layout: fixed;\n  border: 1.25px solid #000000;\n  border-bottom: 1.25px solid #000000;\n  background-color: #ffffff;\n  color: #000000;\n}\n\n.pa-grid-table thead {\n  display: table-header-group;\n}\n\n.pa-grid-table t:host {\n  height: 100%;\n}\n\n.pa-grid-table th,\n.pa-grid-table td {\n  border: 1px solid #000000;\n  border-bottom: 1.25px solid #000000;\n  padding: 7px 9px;\n  font-size: 15px !important;\n  line-height: 1.35;\n  color: #000000 !important;\n  vertical-align: top;\n  word-wrap: break-word;\n  overflow-wrap: anywhere;\n}\n\n.pa-grid-table th {\n  font-weight: 700;\n  text-align: center;\n  background-color: #ffffff;\n  color: #000000 !important;\n  padding: 6px 8px;\n  border-bottom: 1.25px solid #000000;\n}\n\n/* ช่องแก้ไขข้อความ inline ให้ขยายเต็มความสูงของเซลล์ในตาราง */\n.editable-cell {\n  outline: none;\n  width: 100%;\n  height: 100%;\n  min-height: 100%;\n  font-size: 15px !important;\n  line-height: 1.35;\n  color: #000000 !important;\n  white-space: pre-line;\n  border-radius: 2px;\n  transition: background-color 0.12s ease;\n}\n\n.editable-cell:hover {\n  background-color: #f3f7f2;\n}\n\n.editable-cell:focus {\n  background-color: #eef6ef;\n  box-shadow: inset 0 0 0 1px #2e6f40;\n}\n\n/* รายการผลงานที่ดึงมาจากชีทในคอลัมน์กลาง */\n.sheet-log-list {\n  margin-top: 2px;\n  display: flex;\n  flex-direction: column;\n  gap: 0;\n}\n\n.sheet-log-entry {\n  margin: 0;\n  padding: 0;\n  font-size: 15px !important;\n  line-height: 1.25;\n  color: #000000 !important;\n  break-inside: avoid;\n  page-break-inside: avoid;\n}\n\n.sheet-log-index {\n  font-weight: 600;\n  margin-right: 2px;\n}\n\n.sheet-log-meta {\n  font-weight: 600;\n  color: #000000 !important;\n}\n\n.sheet-log-link {\n  color: #000000 !important;\n  text-decoration: underline;\n  word-break: break-all;\n}\n\n/* รูปหลักฐาน: ไม่มีกรอบดำบังคับ คงสัดส่วนจริง และสูงสุด 6 รูปต่อหน้า */\n.sheet-evidence-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 8px;\n  margin-top: 6px;\n  align-items: center;\n  justify-items: center;\n  break-inside: avoid;\n  page-break-inside: avoid;\n}\n\n.sheet-evidence-item {\n  border: none;\n  padding: 0;\n  background: transparent;\n  box-shadow: none;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 100%;\n  break-inside: avoid;\n  page-break-inside: avoid;\n}\n\n.editable-cell img,\n.sheet-evidence-img {\n  width: auto;\n  height: auto;\n  max-width: 100%;\n  max-height: 145px;\n  object-fit: contain;\n  display: block;\n  margin: 0 auto;\n  border: none;\n  border-radius: 0;\n  box-shadow: none;\n  break-inside: avoid;\n  page-break-inside: avoid;\n}\n\n/* สถานะการคำนวณ/จัดหน้าอัตโนมัติ */\n#pagination-measure-box {\n  position: fixed;\n  visibility: hidden;\n  pointer-events: none;\n  left: -9999px;\n  top: 0;\n  width: var(--a4-width);\n  padding: 10mm 13mm 10mm 13mm;\n}\n\n/* บล็อกลงนามรับรองท้ายรายงาน (ไม่มีกรอบ) */\n.signature-box {\n  margin-top: 12px;\n  padding: 0;\n  border: none;\n  background: transparent;\n  box-shadow: none;\n  font-size: 15px !important;\n  color: #000000 !important;\n  page-break-inside: avoid;\n  break-inside: avoid;\n}\n\n/* การตั้งค่าการพิมพ์ (Print / Save as PDF) — แนวนอน A4 */\n\n\n@media print {\n  .no-print {\n    display: none !important;\n  }\n\n  *,\n  :host,\n  th,\n  td,\n  .editable-cell,\n  .signature-box,\n  .sheet-page-number,\n  .sheet-log-entry,\n  .sheet-log-meta,\n  .sheet-log-link {\n    font-family: var(--font-sarabun-new) !important;\n    font-size: 15px !important;\n    color: #000000 !important;\n  }\n\n  :host {\n    background-color: #ffffff !important;\n    color: #000000 !important;\n    margin: 0 !important;\n    padding: 0 !important;\n  }\n\n  #sheets-stack,\n  #pages-mount {\n    padding: 0 !important;\n    margin: 0 !important;\n    gap: 0 !important;\n    width: 100% !important;\n    max-width: 100% !important;\n  }\n\n  .sheet-container {\n    max-width: 100% !important;\n    width: 100% !important;\n    margin: 0 !important;\n    padding: 0 !important;\n    box-shadow: none !important;\n    page-break-after: always;\n    break-after: page;\n  }\n\n  .sheet-container:last-child {\n    page-break-after: auto;\n    break-after: auto;\n  }\n\n  .a4-sheet {\n    width: 100% !important;\n    max-width: 100% !important;\n    min-height: 184mm !important;\n    height: auto !important;\n    box-shadow: none !important;\n    margin: 0 !important;\n    padding: 2mm 2mm 4mm 2mm !important;\n  }\n\n  .sheet-table-wrap,\n  .pa-grid-table,\n  .pa-grid-table tbody,\n  .pa-grid-table tbody tr,\n  .pa-grid-table tbody td {\n    height: 100% !important;\n  }\n\n  .pa-grid-table {\n    border: 1.25px solid #000000 !important;\n    border-bottom: 1.25px solid #000000 !important;\n  }\n\n  .pa-grid-table th,\n  .pa-grid-table td {\n    border: 1px solid #000000 !important;\n    border-bottom: 1.25px solid #000000 !important;\n  }\n\n  .pa-grid-table tr,\n  .pa-grid-table td,\n  .sheet-log-entry,\n  .sheet-evidence-item,\n  .signature-box {\n    break-inside: avoid;\n    page-break-inside: avoid;\n  }\n\n  .sheet-evidence-item {\n    border: none !important;\n    padding: 0 !important;\n    background: transparent !important;\n    box-shadow: none !important;\n  }\n\n  .sheet-evidence-img {\n    width: auto !important;\n    height: auto !important;\n    max-width: 100% !important;\n    max-height: 122px !important;\n    object-fit: contain !important;\n    border: none !important;\n    box-shadow: none !important;\n  }\n\n  .signature-box {\n    margin-top: 8px !important;\n    padding: 0 !important;\n    border: none !important;\n    background: transparent !important;\n    box-shadow: none !important;\n  }\n\n  .sheet-page-number {\n    margin-top: 3px;\n    color: #000000 !important;\n  }\n\n  .pa-grid-table thead {\n    display: table-header-group !important;\n  }\n\n  .editable-cell:hover,\n  .editable-cell:focus {\n    background-color: transparent !important;\n    box-shadow: none !important;\n  }\n}";
  style.textContent += "\n/* Place the caption on the actual photo, not on the surrounding photo slot. */\n.sheet-evidence-grid {align-items:start;grid-auto-rows:minmax(122px,auto)}\nfigure.sheet-evidence-item {\n  display:block;position:relative;width:fit-content;max-width:100%;height:122px;align-self:start;margin:0\n}\nfigure.sheet-evidence-item > .sheet-evidence-img {\n  width:auto;height:122px;max-width:100%;max-height:122px;object-fit:contain\n}\n.sheet-evidence-item > .sheet-evidence-caption {\n  position:absolute;inset-inline:0;bottom:5px;min-width:0;\n  margin:0;padding:0 5px;background:none;text-align:center;\n  line-height:1.15;overflow-wrap:anywhere;pointer-events:none\n}\n.sheet-evidence-item > .sheet-evidence-caption,\n.sheet-evidence-item > .sheet-evidence-caption p {\n  color:#fff!important;font-weight:700;\n  text-shadow:0 1px 2px #000,0 0 2px #000,1px 0 1px #000,-1px 0 1px #000;\n  -webkit-print-color-adjust:exact;print-color-adjust:exact\n}\n.sheet-evidence-caption p+p {margin-top:3px}\n";
  shadow.append(style);
  const template = root.document.createElement('template');
  template.innerHTML = "<div id=\"sheets-stack\" class=\"min-h-screen py-5 px-2 sm:px-6 flex flex-col items-center gap-6\">\n    <!-- แผงควบคุมด้านบน (ซ่อนตอนพิมพ์) -->\n    <section class=\"control-panel no-print p-3.5 sm:px-5 sm:py-4\" aria-label=\"แผงควบคุมรายงาน\">\n      <div class=\"flex flex-col md:flex-row md:items-end justify-between gap-3\">\n        <!-- ช่องซ้าย: ค้นหา / เลือกชื่อผู้รับการประเมิน -->\n        <div class=\"flex-1 min-w-[240px] relative\">\n          <label for=\"input-assessee\" class=\"block font-semibold text-black mb-1\">\n            ชื่อผู้รับการประเมิน\n          </label>\n          <div class=\"relative flex items-center\">\n            <input\n              id=\"input-assessee\"\n              type=\"text\"\n              autocomplete=\"off\"\n              value=\"ธีรพงษ์ การะเกตุ\"\n              class=\"sage-input w-full pr-9\"\n              placeholder=\"ค้นหาชื่อผู้รับการประเมิน...\"\n              aria-expanded=\"false\"\n              aria-controls=\"staff-dropdown-popup\"\n            />\n            <button\n              id=\"btn-toggle-staff-popup\"\n              type=\"button\"\n              class=\"staff-dropdown-arrow-btn\"\n              aria-label=\"เปิดหรือปิดรายชื่อบุคลากร\"\n              tabindex=\"-1\"\n            >\n              <svg class=\"w-4 h-4\" viewBox=\"0 0 20 20\" fill=\"currentColor\" aria-hidden=\"true\">\n                <path fill-rule=\"evenodd\" d=\"M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z\" clip-rule=\"evenodd\" />\n              </svg>\n            </button>\n          </div>\n\n          <!-- ป๊อปอัปรายชื่อธีมเดียวกับแผงควบคุม -->\n          <div\n            id=\"staff-dropdown-popup\"\n            class=\"staff-popup-menu hidden\"\n            role=\"listbox\"\n            aria-label=\"รายชื่อผู้รับการประเมิน\"\n          ></div>\n        </div>\n\n        <!-- ช่องขวา: เดือนที่รายงาน + ปุ่มดึงข้อมูลจากชีท + ปุ่มพิมพ์ / บันทึกเป็น PDF -->\n        <div class=\"flex flex-col sm:flex-row sm:items-end gap-2.5\">\n          <div>\n            <label for=\"input-month\" class=\"block font-semibold text-black mb-1\">\n              เดือนที่รายงาน\n            </label>\n            <input\n              id=\"input-month\"\n              type=\"month\"\n              value=\"2026-11\"\n              class=\"sage-input w-full sm:w-48\"\n            />\n          </div>\n\n          <button\n            id=\"btn-sync-sheet\"\n            type=\"button\"\n            class=\"btn-sync-sage h-[40px] flex items-center justify-center gap-1.5\"\n          >\n            <svg class=\"w-4 h-4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" viewBox=\"0 0 24 24\" aria-hidden=\"true\">\n              <path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15\" />\n            </svg>\n            <span id=\"btn-sync-label\">ดึงข้อมูลจากชีท</span>\n          </button>\n\n          <button\n            id=\"btn-print-pdf\"\n            type=\"button\"\n            class=\"btn-print-green h-[40px] flex items-center justify-center gap-1.5\"\n          >\n            <svg class=\"w-4 h-4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" viewBox=\"0 0 24 24\" aria-hidden=\"true\">\n              <path stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z\" />\n            </svg>\n            <span>พิมพ์ / บันทึกเป็น PDF</span>\n          </button>\n        </div>\n      </div>\n\n      <!-- แถบสถานะการดึงข้อมูลจากชีท PA_Reports -->\n      <div id=\"sheet-sync-status\" class=\"mt-2 text-black\" role=\"status\" aria-live=\"polite\">\n        แหล่งข้อมูลชีท: PA_Reports (รอโหลดข้อมูล...)\n      </div>\n    </section>\n\n    <!-- พื้นที่แสดงแผ่นกระดาษ A4 ที่แบ่งหน้าอัตโนมัติ -->\n    <div id=\"pages-mount\" class=\"w-full flex flex-col items-center gap-6\" aria-live=\"polite\"></div>\n  </div>\n\n  <!-- กล่องซ่อนสำหรับวัดความสูงแต่ละแถวเพื่อแบ่งหน้า A4 อัตโนมัติ -->\n  <div id=\"pagination-measure-box\" class=\"no-print\" aria-hidden=\"true\"></div>";
  shadow.append(template.content);
  const fonts = root.document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.href = 'https://fonts.googleapis.com/css2?family=Prompt:wght@400;500;600;700&family=Sarabun:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap';
  fonts.addEventListener('load', () => root.document.fonts?.ready.then(() => {
    if (root.location.hash === '#pa-online') root.dispatchEvent(new Event('resize'));
  }));
  root.document.head.append(fonts);
  shadow.getElementById('btn-print-pdf').addEventListener('click', () => root.print());
  const scope = Object.create(null);
  scope.addEventListener = root.addEventListener.bind(root);
  const shadowDocument = {
    getElementById: id => shadow.getElementById(id),
    addEventListener: root.document.addEventListener.bind(root.document),
    get readyState() { return 'complete'; },
    get activeElement() { return shadow.activeElement; },
    set title(_) {} // Keep the app tab title when switching sections.
  };
  function safeFetch(input, options) {
    const url = new URL(input);
    const sheetPath = '/spreadsheets/d/1uLeX1WF84RRZgBgpOAcYNFzBtvp2xMnLQnld879hrrc/';
    if (url.origin !== 'https://docs.google.com' ||
        !['gviz/tq','export'].some(suffix => url.pathname === sheetPath + suffix) ||
        !['385620093','481879025'].includes(url.searchParams.get('gid')))
      return Promise.reject(new Error('Unsupported report data URL'));
    return root.fetch(url.href, {...options, method:'GET'});
  }
  (function (window, document, fetch) {
/**
 * คลังหัวข้อ PA กลางและหัวข้อเฉพาะของแต่ละกลุ่ม/รายบุคคล
 */
window.PA_CATALOG = {
  /* ==================== ชุดเดิมของธีรพงษ์และพวก (9 คน) ==================== */
  'cat-waste-1-1': {
    id: 'cat-waste-1-1',
    type: 'topic',
    task: [
      'ภาระงานตามข้อตกลงการปฏิบัติงาน',
      '1. งานตามภาระงานหลักและระบบข้อมูล',
      '1.1 ยกระดับการคัดแยกขยะ: สนับสนุนการจัดการข้อมูลและคัดแยกขยะทุกประเภท ติดตามการทิ้งขยะของส่วนงาน และสนับสนุนการจัดการขยะในอาคารที่กองดูแล'
    ].join('\n'),
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-dx-1-2': {
    id: 'cat-dx-1-2',
    type: 'topic',
    task: [
      'ภาระงานตามข้อตกลงการปฏิบัติงาน',
      '1. งานตามภาระงานหลักและระบบข้อมูล',
      '1.2 Digital Transformation: สนับสนุนการกรอกข้อมูลใน OPPE Work Data สำหรับ OPPE-01-P-04 (ความสามารถและความตระหนัก), OPPE-01-P-13 (เฝ้าระวังสุขภาพพนักงาน) และ OPPE-06-P-01 (จัดการขยะ)'
    ].join('\n'),
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-venue-2-1': {
    id: 'cat-venue-2-1',
    type: 'topic',
    task: [
      'ภาระงานตามข้อตกลงการปฏิบัติงาน',
      '2. งานด้านบริการสถานที่ การผลิตปุ๋ยอินทรีย์ และสิ่งแวดล้อม',
      '2.1 ขนย้ายสิ่งของและอุปกรณ์ รวมถึงจัดโต๊ะและเก้าอี้สำหรับกิจกรรมและพิธีการของมหาวิทยาลัยและส่วนงาน'
    ].join('\n'),
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-compost-2-2': {
    id: 'cat-compost-2-2',
    type: 'topic',
    task: [
      'ภาระงานตามข้อตกลงการปฏิบัติงาน',
      '2. งานด้านบริการสถานที่ การผลิตปุ๋ยอินทรีย์ และสิ่งแวดล้อม',
      '2.2 ควบคุมขั้นตอนการผลิตปุ๋ยหมักชีวภาพ',
      '- 2.2.1 รับกิ่งไม้สดมาบดย่อย',
      '- 2.2.2 ขึ้นกองปุ๋ยและผสมขี้วัว',
      '- 2.2.3 รดน้ำและเติมอากาศให้กองปุ๋ย',
      '- 2.2.4 ล้มกองปุ๋ยแล้วนำไปตากแดด',
      '- 2.2.5 เก็บปุ๋ยที่ตากแห้งแล้วนำไปบด',
      '- 2.2.6 บรรจุปุ๋ยลงถุงสำหรับขาย',
      '- 2.2.7 ดูแลความเรียบร้อยและทำความสะอาดพื้นที่ อุปกรณ์ เครื่องบด และเครื่องซีล'
    ].join('\n'),
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-bioferment-2-3': {
    id: 'cat-bioferment-2-3',
    type: 'topic',
    task: [
      'ภาระงานตามข้อตกลงการปฏิบัติงาน',
      '2. งานด้านบริการสถานที่ การผลิตปุ๋ยอินทรีย์ และสิ่งแวดล้อม',
      '2.3 ปฏิบัติงานผลิตน้ำหมักชีวภาพ'
    ].join('\n'),
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-urgent-2-4': {
    id: 'cat-urgent-2-4',
    type: 'topic',
    task: [
      'ภาระงานตามข้อตกลงการปฏิบัติงาน',
      '2. งานด้านบริการสถานที่ การผลิตปุ๋ยอินทรีย์ และสิ่งแวดล้อม',
      '2.4 ช่วยงานเร่งด่วน เช่น เคลื่อนย้ายสิ่งของเมื่อขอกำลังคน'
    ].join('\n'),
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-foodwaste-2-5': {
    id: 'cat-foodwaste-2-5',
    type: 'topic',
    task: [
      'ภาระงานตามข้อตกลงการปฏิบัติงาน',
      '2. งานด้านบริการสถานที่ การผลิตปุ๋ยอินทรีย์ และสิ่งแวดล้อม',
      '2.5 จัดการเศษอาหารโดยนำมาผลิตเป็นปุ๋ยอินทรีย์'
    ].join('\n'),
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-special-3-1': {
    id: 'cat-special-3-1',
    type: 'topic',
    task: [
      'ภาระงานตามข้อตกลงการปฏิบัติงาน',
      '3. งานที่ได้รับมอบหมาย',
      '- 3.1 จัดการขยะในกิจกรรมพิเศษ'
    ].join('\n'),
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-common-4-1': {
    id: 'cat-common-4-1',
    type: 'topic',
    task: [
      'ภาระงานตามข้อตกลงการปฏิบัติงาน',
      '4. กิจกรรมส่วนกลาง',
      '4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อมและของมหาวิทยาลัย'
    ].join('\n'),
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },

  /* ==================== ชุดหน่วยสวนและสนับสนุนกิจกรรม (ชาย ศรีสุริยวงษ์ — 10 คน) ==================== */
  'cat-garden-1-1': {
    id: 'cat-garden-1-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล (หน่วยสวนและสนับสนุนกิจกรรม)\n1.1 ยกระดับการคัดแยกขยะ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-garden-1-2': {
    id: 'cat-garden-1-2',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล (หน่วยสวนและสนับสนุนกิจกรรม)\n1.2 Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-garden-2-1': {
    id: 'cat-garden-2-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านบริการสถานที่ จัดภูมิทัศน์ และสนับสนุนกิจกรรม\n2.1 ดูแลบำรุงรักษารถฟาร์มเกษตรและเครื่องมือที่ใช้ในการปฏิบัติงานให้พร้อมใช้งานอยู่เสมอ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-garden-2-2': {
    id: 'cat-garden-2-2',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านบริการสถานที่ จัดภูมิทัศน์ และสนับสนุนกิจกรรม\n2.2 ปฏิบัติงานให้บริการจัดต้นไม้ตกแต่งสถานที่ตามงานพิธีการต่าง ๆ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-garden-2-3': {
    id: 'cat-garden-2-3',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านบริการสถานที่ จัดภูมิทัศน์ และสนับสนุนกิจกรรม\n2.3 ปฏิบัติงานเพาะชำไม้กระถางเพื่อรองรับการให้บริการและจัดจำหน่ายในโครงการ MU GARDEN',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-garden-2-4': {
    id: 'cat-garden-2-4',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านบริการสถานที่ จัดภูมิทัศน์ และสนับสนุนกิจกรรม\n2.4 ดูแลภูมิทัศน์บริเวณอาคารเพาะชำ บำรุงดูแล และรักษาต้นไม้และไม้กระถางต่าง ๆ ในโครงการ MU GARDEN / สวนแนวตั้ง',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-garden-2-5': {
    id: 'cat-garden-2-5',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านบริการสถานที่ จัดภูมิทัศน์ และสนับสนุนกิจกรรม\n2.5 ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่าง ๆ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-garden-2-6': {
    id: 'cat-garden-2-6',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านบริการสถานที่ จัดภูมิทัศน์ และสนับสนุนกิจกรรม\n2.6 ปฏิบัติงานขนย้ายจัดเก็บขยะเศษอาหารส่วนงานต่าง ๆ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-garden-3-1': {
    id: 'cat-garden-3-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n3. งานที่ได้รับมอบหมาย\n3.1 บริหารจัดการขยะกิจกรรมพิเศษ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-garden-4-1': {
    id: 'cat-garden-4-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n4. กิจกรรมส่วนกลาง\n4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },

  /* ==================== 1. ชุดคนขับรถ (2 คน) ==================== */
  'cat-driver-1-1': {
    id: 'cat-driver-1-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล (ชุดคนขับรถ)\n1.1 ยกระดับการคัดแยกขยะ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-driver-1-2': {
    id: 'cat-driver-1-2',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล (ชุดคนขับรถ)\n1.2 ปรับระบบการทำงานโดยใช้ฐานข้อมูลตามแนวทาง OPPE Work Data',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-driver-2-1': {
    id: 'cat-driver-2-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านขับรถและสนับสนุนการปฏิบัติงาน\n2.1 ขับรถยนต์ให้บริการนักศึกษาและหน่วยงานตามที่ขอ รวมถึงขับรถไปซื้อน้ำมันและอุปกรณ์สำหรับงาน',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-driver-2-2': {
    id: 'cat-driver-2-2',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านขับรถและสนับสนุนการปฏิบัติงาน\n2.2 บำรุงรักษารถยนต์ให้พร้อมใช้งานเสมอ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-driver-2-3': {
    id: 'cat-driver-2-3',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านขับรถและสนับสนุนการปฏิบัติงาน\n2.3 ล้างและทำความสะอาดรถยนต์ที่ใช้ปฏิบัติงาน',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-driver-2-4': {
    id: 'cat-driver-2-4',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านขับรถและสนับสนุนการปฏิบัติงาน\n2.4 ขับรถอย่างระมัดระวังและปฏิบัติตามกฎจราจร',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-driver-2-5': {
    id: 'cat-driver-2-5',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านขับรถและสนับสนุนการปฏิบัติงาน\n2.5 ช่วยงานเร่งด่วน เช่น เคลื่อนย้ายสิ่งของเมื่อขอกำลังคน',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-driver-2-6': {
    id: 'cat-driver-2-6',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านขับรถและสนับสนุนการปฏิบัติงาน\n2.6 ตรวจนับอุปกรณ์ที่ให้บริการและตรวจความเสียหายก่อนเก็บทุกครั้ง',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-driver-3-1': {
    id: 'cat-driver-3-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n3. งานที่ได้รับมอบหมาย\n3.1 จัดการขยะในกิจกรรมพิเศษ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-driver-4-1': {
    id: 'cat-driver-4-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n4. กิจกรรมส่วนกลาง\n4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อมและของมหาวิทยาลัย',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },

  /* ==================== 2. ชุดกวาดถนน (4 คน) ==================== */
  'cat-sweeper-1-1': {
    id: 'cat-sweeper-1-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล (ชุดกวาดถนน)\n1.1 ยกระดับการคัดแยกขยะ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-sweeper-1-2': {
    id: 'cat-sweeper-1-2',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล (ชุดกวาดถนน)\n1.2 ปรับระบบการทำงานโดยใช้ฐานข้อมูลตามแนวทาง OPPE Work Data',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-sweeper-2-1': {
    id: 'cat-sweeper-2-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานกวาดถนนและดูแลรักษาอุปกรณ์\n2.1 ขับรถกวาดและทำความสะอาดถนนรอบมหาวิทยาลัย ช่วง 05.00–13.00 น. ตามแบบ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-sweeper-2-2': {
    id: 'cat-sweeper-2-2',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานกวาดถนนและดูแลรักษาอุปกรณ์\n2.2 ดูแลและบำรุงรักษารถกวาดถนนให้พร้อมใช้',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-sweeper-2-3': {
    id: 'cat-sweeper-2-3',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานกวาดถนนและดูแลรักษาอุปกรณ์\n2.3 ขับรถกวาดถนนอย่างระมัดระวังเพื่อไม่ให้เกิดอุบัติเหตุ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-sweeper-2-4': {
    id: 'cat-sweeper-2-4',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานกวาดถนนและดูแลรักษาอุปกรณ์\n2.4 ช่วยงานเร่งด่วน เช่น เคลื่อนย้ายสิ่งของเมื่อขอกำลังคน',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-sweeper-2-5': {
    id: 'cat-sweeper-2-5',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานกวาดถนนและดูแลรักษาอุปกรณ์\n2.5 ช่วยซ่อมบำรุงและดูแลรถยนต์ที่อาคารอนุรักษ์สิ่งแวดล้อม',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-sweeper-3-1': {
    id: 'cat-sweeper-3-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n3. งานที่ได้รับมอบหมาย\n3.1 จัดการขยะในกิจกรรมพิเศษ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-sweeper-4-1': {
    id: 'cat-sweeper-4-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n4. กิจกรรมส่วนกลาง\n4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อมและของมหาวิทยาลัย',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },

  /* ==================== 3. ชุดเก็บขยะ (2 คน) ==================== */
  'cat-collector-1-1': {
    id: 'cat-collector-1-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล (ชุดเก็บขยะ)\n1.1 ยกระดับการคัดแยกขยะ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-collector-1-2': {
    id: 'cat-collector-1-2',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล (ชุดเก็บขยะ)\n1.2 ปรับระบบการทำงานโดยใช้ฐานข้อมูลตามแนวทาง OPPE Work Data',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-collector-2-1': {
    id: 'cat-collector-2-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานเก็บขยะและดูแลจุดพักขยะ\n2.1 ขับรถฟาร์มเกษตรเก็บขยะและเปลี่ยนถุงตามจุดต่าง ๆ แล้วนำขยะไปยังจุดพักในมหาวิทยาลัย ช่วง 05.00–13.00 น. ตามแบบ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-collector-2-2': {
    id: 'cat-collector-2-2',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานเก็บขยะและดูแลจุดพักขยะ\n2.2 ล้างทำความสะอาดจุดพักขยะ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-collector-2-3': {
    id: 'cat-collector-2-3',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานเก็บขยะและดูแลจุดพักขยะ\n2.3 เช็ดทำความสะอาดถังขยะในพื้นที่ส่วนกลาง',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-collector-2-4': {
    id: 'cat-collector-2-4',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานเก็บขยะและดูแลจุดพักขยะ\n2.4 ดูแลและบำรุงรักษาอุปกรณ์ที่ใช้ทำงาน',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-collector-2-5': {
    id: 'cat-collector-2-5',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานเก็บขยะและดูแลจุดพักขยะ\n2.5 ช่วยงานเร่งด่วน เช่น เคลื่อนย้ายสิ่งของเมื่อขอกำลังคน',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-collector-3-1': {
    id: 'cat-collector-3-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n3. งานที่ได้รับมอบหมาย\n3.1 จัดการขยะในกิจกรรมพิเศษ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-collector-4-1': {
    id: 'cat-collector-4-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n4. กิจกรรมส่วนกลาง\n4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อมและของมหาวิทยาลัย',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },

  /* ==================== ไตรรงค์ นาคไร่ขิง (ผู้ช่วยช่างทั่วไป — 9 ข้อ) ==================== */
  'cat-mech-1-1': {
    id: 'cat-mech-1-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล (ผู้ช่วยช่างทั่วไป)\n1.1 ยกระดับการคัดแยกขยะ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-mech-1-2': {
    id: 'cat-mech-1-2',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล (ผู้ช่วยช่างทั่วไป)\n1.2 ปรับปรุงระบบการทำงานโดยใช้ฐานข้อมูลตามแนวทาง OPPE Work Data',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-mech-2-1': {
    id: 'cat-mech-2-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานช่าง ซ่อมบำรุง และจ่ายน้ำมันเชื้อเพลิง\n2.1 ซ่อมแซมอุปกรณ์การเกษตร เช่น เครื่องตัดหญ้าและครุภัณฑ์ ให้กลับมาใช้งานได้',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-mech-2-2': {
    id: 'cat-mech-2-2',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานช่าง ซ่อมบำรุง และจ่ายน้ำมันเชื้อเพลิง\n2.2 ทำงานช่างเบื้องต้น เช่น ลับคมใบมีดใหญ่ ต่อท่อน้ำ เชื่อมเหล็ก และประดิษฐ์ชิ้นงานเพื่อสนับสนุนงานของหน่วยงาน',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-mech-2-3': {
    id: 'cat-mech-2-3',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานช่าง ซ่อมบำรุง และจ่ายน้ำมันเชื้อเพลิง\n2.3 ปฏิบัติงานเร่งด่วน เช่น ช่วยเคลื่อนย้ายสิ่งของเมื่อมีการขอกำลังคน',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-mech-2-4': {
    id: 'cat-mech-2-4',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานช่าง ซ่อมบำรุง และจ่ายน้ำมันเชื้อเพลิง\n2.4 ตรวจสภาพรถยนต์ จักรยานยนต์ และเครื่องจักรตามรอบซ่อมบำรุง',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-mech-2-5': {
    id: 'cat-mech-2-5',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานช่าง ซ่อมบำรุง และจ่ายน้ำมันเชื้อเพลิง\n2.5 จ่ายน้ำมันเชื้อเพลิงเวลา 08.00–09.00 น. และ 13.00–13.30 น. ทุกวันทำการ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-mech-3-1': {
    id: 'cat-mech-3-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n3. งานที่ได้รับมอบหมาย\n3.1 บริหารจัดการขยะกิจกรรมพิเศษ',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  },
  'cat-mech-4-1': {
    id: 'cat-mech-4-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n4. กิจกรรมส่วนกลาง\n4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อมและของมหาวิทยาลัย',
    progress: 'เป้าหมาย\n',
    obstacle: ''
  }
};
/**
 * รายชื่อบุคลากรทั้ง 43 คน และข้อตกลงการปฏิบัติงาน (PA) รายบุคคล
 */
window.PA_STAFF_DIRECTORY = [
  'กรรณิการ์ ศรีราณี',
  'กฤษณ ทองศรีเมือง',
  'จวน แก่นละออ',
  'จักรี โพธิ์ทอง',
  'จีรวัฒน์ หลีล้วน',
  'ชาย ศรีสุริยวงษ์',
  'ไตรรงค์ นาคไร่ขิง',
  'ธนกฤต เพ็งนาเรนทร์',
  'ธนดล เรืองสุภาพ',
  'ธีรพงษ์ การะเกตุ',
  'นิรมล กมลยชาติ',
  'บุญเลิศ ต่ายกระทึก',
  'พรภพ ยาเณร',
  'มนตรี นาคไร่ขิง',
  'มนัสชาย ประเดิมชัย',
  'วรพจน์ เฉลิมกลิ่น',
  'วศิน แสวงสุข',
  'วันชนะ พลายจันทร์',
  'วิทวัฒน์ กิจคงชีพ',
  'วีรยุทธ ทัศนดี',
  'ศราวุธ เนียมหมวด',
  'ศราวุธ พรศรี',
  'ศิริชัย สว่างชม',
  'ศิริ โตโสภณ',
  'ศุภชัย เนียมสุภาพ',
  'สมชาย สุวิมล',
  'สมนึก แจ้งเจียนหัด',
  'สมพงษ์ พิเชฐบวรกุล',
  'สมพล คงอยู่',
  'สมหมาย เรืองยศ',
  'สราวุฒิ โตสัมพันธ์',
  'สวัสดิ์ อาจมาก',
  'สุดารัตน์ คำภิมูล',
  'เสน่ห์ ทองศรีเมือง',
  'หนึ่ง เที่ยงราตรี',
  'อนนท์ ปรางค์แก้ว',
  'อนันต์ ฤทธิ์คำรพ',
  'อนิน นาควัชระ',
  'อนุรักษ์ สีสดใส',
  'อภิชาติ มอญสะแก',
  'อัครเดช ดนุดิษฐ',
  'อำนาจ ศรีสัมพันธ์',
  'อุทัยวรรณ เกิดบุญ'
];

function createTopicItem(id, taskText, progressText = 'เป้าหมาย\n') {
  return {
    id,
    type: 'topic',
    task: taskText,
    progress: progressText,
    obstacle: ''
  };
}

const TEERAPONG_PA_CATALOG_IDS = [
  'cat-waste-1-1',
  'cat-dx-1-2',
  'cat-venue-2-1',
  'cat-compost-2-2',
  'cat-bioferment-2-3',
  'cat-urgent-2-4',
  'cat-foodwaste-2-5',
  'cat-special-3-1',
  'cat-common-4-1'
];

const SAME_AS_TEERAPONG_STAFF = [
  'ธีรพงษ์ การะเกตุ',
  'กฤษณ ทองศรีเมือง',
  'วันชนะ พลายจันทร์',
  'วีรยุทธ ทัศนดี',
  'ศิริชัย สว่างชม',
  'สมชาย สุวิมล',
  'อนนท์ ปรางค์แก้ว',
  'อนุรักษ์ สีสดใส',
  'อำนาจ ศรีสัมพันธ์'
];

const CHAI_GARDEN_PA_CATALOG_IDS = [
  'cat-garden-1-1',
  'cat-garden-1-2',
  'cat-garden-2-1',
  'cat-garden-2-2',
  'cat-garden-2-3',
  'cat-garden-2-4',
  'cat-garden-2-5',
  'cat-garden-2-6',
  'cat-garden-3-1',
  'cat-garden-4-1'
];

const SAME_AS_CHAI_STAFF = [
  'ชาย ศรีสุริยวงษ์',
  'จวน แก่นละออ',
  'จักรี โพธิ์ทอง',
  'ธนกฤต เพ็งนาเรนทร์',
  'ธนดล เรืองสุภาพ',
  'สมนึก แจ้งเจียนหัด',
  'สมหมาย เรืองยศ',
  'หนึ่ง เที่ยงราตรี',
  'อนันต์ ฤทธิ์คำรพ',
  'อัครเดช ดนุดิษฐ'
];

const DRIVER_PA_CATALOG_IDS = [
  'cat-driver-1-1',
  'cat-driver-1-2',
  'cat-driver-2-1',
  'cat-driver-2-2',
  'cat-driver-2-3',
  'cat-driver-2-4',
  'cat-driver-2-5',
  'cat-driver-2-6',
  'cat-driver-3-1',
  'cat-driver-4-1'
];

const DRIVER_STAFF = ['พรภพ ยาเณร', 'อภิชาติ มอญสะแก'];

const SWEEPER_PA_CATALOG_IDS = [
  'cat-sweeper-1-1',
  'cat-sweeper-1-2',
  'cat-sweeper-2-1',
  'cat-sweeper-2-2',
  'cat-sweeper-2-3',
  'cat-sweeper-2-4',
  'cat-sweeper-2-5',
  'cat-sweeper-3-1',
  'cat-sweeper-4-1'
];

const SWEEPER_STAFF = ['มนตรี นาคไร่ขิง', 'ศิริ โตโสภณ', 'ศุภชัย เนียมสุภาพ', 'สวัสดิ์ อาจมาก'];

const COLLECTOR_PA_CATALOG_IDS = [
  'cat-collector-1-1',
  'cat-collector-1-2',
  'cat-collector-2-1',
  'cat-collector-2-2',
  'cat-collector-2-3',
  'cat-collector-2-4',
  'cat-collector-2-5',
  'cat-collector-3-1',
  'cat-collector-4-1'
];

const COLLECTOR_STAFF = ['วิทวัฒน์ กิจคงชีพ', 'เสน่ห์ ทองศรีเมือง'];

const TRIRONG_PA_CATALOG_IDS = [
  'cat-mech-1-1',
  'cat-mech-1-2',
  'cat-mech-2-1',
  'cat-mech-2-2',
  'cat-mech-2-3',
  'cat-mech-2-4',
  'cat-mech-2-5',
  'cat-mech-3-1',
  'cat-mech-4-1'
];

const STANDARD_BASELINE_CATALOG_IDS = [
  'cat-waste-1-1',
  'cat-venue-2-1',
  'cat-special-3-1',
  'cat-common-4-1'
];

const MANASCHAI_MAIN_GOAL =
  'เป้าหมาย\nควบคุมการปฏิบัติงานตาม ISO 14001:2015 และ ISO 45001:2018 (รายงานในฐานะผู้กำกับดูแล)\n';

window.PA_PROFILES = {};

SAME_AS_TEERAPONG_STAFF.forEach((fullName) => {
  window.PA_PROFILES[fullName] = {
    catalogIds: [...TEERAPONG_PA_CATALOG_IDS],
    customItems: []
  };
});

SAME_AS_CHAI_STAFF.forEach((fullName) => {
  window.PA_PROFILES[fullName] = {
    catalogIds: [...CHAI_GARDEN_PA_CATALOG_IDS],
    customItems: []
  };
});

DRIVER_STAFF.forEach((fullName) => {
  window.PA_PROFILES[fullName] = {
    catalogIds: [...DRIVER_PA_CATALOG_IDS],
    customItems: []
  };
});

SWEEPER_STAFF.forEach((fullName) => {
  window.PA_PROFILES[fullName] = {
    catalogIds: [...SWEEPER_PA_CATALOG_IDS],
    customItems: []
  };
});

COLLECTOR_STAFF.forEach((fullName) => {
  window.PA_PROFILES[fullName] = {
    catalogIds: [...COLLECTOR_PA_CATALOG_IDS],
    customItems: []
  };
});

window.PA_PROFILES['ไตรรงค์ นาคไร่ขิง'] = {
  catalogIds: [...TRIRONG_PA_CATALOG_IDS],
  customItems: []
};

window.PA_PROFILES['มนัสชาย ประเดิมชัย'] = {
  roleTitle: 'หัวหน้างานภูมิทัศน์และสิ่งแวดล้อม มหาวิทยาลัยมหิดล',
  isSupervisorEvidenceMode: true,
  forceProfileOverride: true,
  catalogIds: [],
  customItems: [
    createTopicItem(
      'manaschai-1-1',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 1: งานตามยุทธศาสตร์ (20%)\n1.1 ยกระดับการคัดแยกขยะสำหรับการจัดกิจกรรมในพื้นที่ส่วนกลาง\n- 1.1.1.1 กิจกรรมส่วนกลางมากกว่า 90% แยกขยะตามแนวทางมหาวิทยาลัย',
      'เป้าหมาย\n- 1.1.1.1 กิจกรรมส่วนกลางมากกว่า 90% แยกขยะตามแนวทางมหาวิทยาลัย\n'
    ),
    createTopicItem(
      'manaschai-1-2',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 1: งานตามยุทธศาสตร์ (20%)\n1.2 จัดทำระบบธนาคารขยะรีไซเคิลเป็นระบบออนไลน์ (Waste Bank Application)\n- 1.2.1.1 ดำเนินการแล้วเสร็จภายในเดือนตุลาคม 2570',
      'เป้าหมาย\n- 1.2.1.1 ดำเนินการแล้วเสร็จภายในเดือนตุลาคม 2570\n'
    ),
    createTopicItem(
      'manaschai-1-3',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 1: งานตามยุทธศาสตร์ (20%)\n1.3 โครงการศูนย์บริหารจัดการชีวมวลครบวงจร\n- 1.3.1.1 ดำเนินงานตามหัวข้อให้ครบ ได้แก่ ร่วมตรวจรับแบบและงานก่อสร้าง จัดทำแผนอัตรากำลังและงบประมาณ และกำหนดแนวทางบริหารศูนย์ (50%)\n- 1.3.1.2 ดำเนินการแล้วเสร็จภายในเดือนตุลาคม 2570 (50%)',
      'เป้าหมาย\n- 1.3.1.1 ดำเนินงานตามหัวข้อให้ครบ ได้แก่ ร่วมตรวจรับแบบและงานก่อสร้าง จัดทำแผนอัตรากำลังและงบประมาณ และกำหนดแนวทางบริหารศูนย์ (50%)\n- 1.3.1.2 ดำเนินการแล้วเสร็จภายในเดือนตุลาคม 2570 (50%)\n'
    ),
    createTopicItem(
      'manaschai-1-4',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 1: งานตามยุทธศาสตร์ (20%)\n1.4 ควบคุมการบริหารจัดการจุดพักขยะ\n- 1.4.1.1 ดำเนินงานให้ครบ: กำหนดสิทธิ์ผู้ทิ้ง สื่อสารวิธีใช้ จัดทำคู่มือและเวียนแจ้ง ควบคุมให้เป็นไปตามมาตรการ และกำหนดแนวทางชั่งน้ำหนักขยะที่ส่งออกจากมหาวิทยาลัย (50%)\n- 1.4.1.2 ดำเนินการแล้วเสร็จภายในเดือนตุลาคม 2570 (50%)',
      'เป้าหมาย\n- 1.4.1.1 ดำเนินงานให้ครบ: กำหนดสิทธิ์ผู้ทิ้ง สื่อสารวิธีใช้ จัดทำคู่มือและเวียนแจ้ง ควบคุมให้เป็นไปตามมาตรการ และกำหนดแนวทางชั่งน้ำหนักขยะที่ส่งออกจากมหาวิทยาลัย (50%)\n- 1.4.1.2 ดำเนินการแล้วเสร็จภายในเดือนตุลาคม 2570 (50%)\n'
    ),
    createTopicItem(
      'manaschai-1-5',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 1: งานตามยุทธศาสตร์ (20%)\n1.5 กำกับดูแลระบบ Digital Transformation ตามแนวทาง OPPE Work Data ในบทบาทผู้พัฒนาระบบงาน\n- 1.5.1.1 ทำครบ 3 ขั้นตอน: มีช่องทางรับข้อมูลออนไลน์ จัดทำฐานข้อมูล และแสดงสถิติหรือสรุปผลเสนอผู้บริหาร\n- ครอบคลุม OPPE-06-P-01 การจัดการขยะ, OPPE-02-P-02 การจัดการภูมิทัศน์และพื้นที่สีเขียว และ OPPE-02-P-03 การจัดการพิธีการและตกแต่งภูมิทัศน์ชั่วคราว',
      'เป้าหมาย\n- 1.5.1.1 ทำครบ 3 ขั้นตอน: มีช่องทางรับข้อมูลออนไลน์ จัดทำฐานข้อมูล และแสดงสถิติหรือสรุปผลเสนอผู้บริหาร\n- ครอบคลุม OPPE-06-P-01 การจัดการขยะ, OPPE-02-P-02 การจัดการภูมิทัศน์และพื้นที่สีเขียว และ OPPE-02-P-03 การจัดการพิธีการและตกแต่งภูมิทัศน์ชั่วคราว\n'
    ),
    createTopicItem(
      'manaschai-1-6',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 1: งานตามยุทธศาสตร์ (20%)\n1.6 กำกับดูแลระบบ Digital Transformation ในบทบาทผู้สนับสนุนการกรอกข้อมูล OPPE Work Data\n- 1.6.1.1 บันทึกและแนบข้อมูลในโฟลเดอร์ที่ถูกต้องครบ 100% (50%)\n- 1.6.1.2 กรอกข้อมูลครบตามระยะเวลาที่กำหนดในสัญญา 100% (50%)\n- ครอบคลุม 3 ระเบียบในข้อ 1.5 และเพิ่ม OPPE-01-P-04 การจัดการความสามารถและความตระหนัก กับ OPPE-01-P-13 การเฝ้าระวังสุขภาพพนักงาน',
      'เป้าหมาย\n- 1.6.1.1 บันทึกและแนบข้อมูลในโฟลเดอร์ที่ถูกต้องครบ 100% (50%)\n- 1.6.1.2 กรอกข้อมูลครบตามระยะเวลาที่กำหนดในสัญญา 100% (50%)\n- ครอบคลุม OPPE-06-P-01, OPPE-02-P-02, OPPE-02-P-03, OPPE-01-P-04 และ OPPE-01-P-13\n'
    ),
    createTopicItem(
      'manaschai-2-1',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 2: งานหลักตามตำแหน่ง (64%)\n2.1 กำกับดูแลและบริหารจัดการงานตามภารกิจของงานภูมิทัศน์และสิ่งแวดล้อม — 2.1.1.1',
      MANASCHAI_MAIN_GOAL
    ),
    createTopicItem(
      'manaschai-2-2',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 2: งานหลักตามตำแหน่ง (64%)\n2.2 กำกับดูแลและบริหารจัดการงานให้บริการจัดโต๊ะ-เก้าอี้ในกิจกรรมและงานต่าง ๆ ของมหาวิทยาลัยและส่วนงาน — 2.2.1.1',
      MANASCHAI_MAIN_GOAL
    ),
    createTopicItem(
      'manaschai-2-3',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 2: งานหลักตามตำแหน่ง (64%)\n2.3 กำกับดูแลและบริหารจัดการให้บริการตกแต่งต้นไม้ในกิจกรรมและงานต่าง ๆ ของมหาวิทยาลัยและส่วนงาน — 2.3.1.1',
      MANASCHAI_MAIN_GOAL
    ),
    createTopicItem(
      'manaschai-2-4',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 2: งานหลักตามตำแหน่ง (64%)\n2.4 กำกับดูแลและบริหารจัดการโครงการปุ๋ยหมักชีวภาพ โครงการน้ำหมักชีวภาพ (EM) และโครงการธนาคารขยะรีไซเคิล — 2.4.1.1',
      MANASCHAI_MAIN_GOAL
    ),
    createTopicItem(
      'manaschai-2-5',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 2: งานหลักตามตำแหน่ง (64%)\n2.5 กำกับดูแลและบริหารจัดการงานเพาะชำต้นไม้ ไม้ดอก และไม้ประดับของโครงการ MU Garden — 2.5.1.1',
      MANASCHAI_MAIN_GOAL
    ),
    createTopicItem(
      'manaschai-2-6',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 2: งานหลักตามตำแหน่ง (64%)\n2.6 กำกับดูแลและบริหารจัดการควบคุมงาน Out Source บำรุงรักษาสนามหญ้า ต้นไม้ และพื้นที่สีเขียวภายในมหาวิทยาลัย — 2.6.1.1',
      MANASCHAI_MAIN_GOAL
    ),
    createTopicItem(
      'manaschai-2-7',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 2: งานหลักตามตำแหน่ง (64%)\n2.7 กำกับดูแลการบริหารจัดการขยะมูลฝอยตามจุดพักขยะต่าง ๆ — 2.7.1.1',
      MANASCHAI_MAIN_GOAL
    ),
    createTopicItem(
      'manaschai-3-1',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 3: งานที่ได้รับมอบหมาย (10%)\n3.1 งานบริหารจัดการขยะ กิจกรรมพิเศษ\n- 3.1.1.1 ดำเนินโครงการแล้วเสร็จ ตามเกณฑ์ที่ต้นฉบับเขียนว่า “มากกว่า 81% - 90%”',
      'เป้าหมาย\n- 3.1.1.1 ดำเนินโครงการแล้วเสร็จ ตามเกณฑ์ “มากกว่า 81% - 90%”\n'
    ),
    createTopicItem(
      'manaschai-4-1',
      'ภาระงานตามข้อตกลงการปฏิบัติงาน\nภาระงาน 4: งานเพื่อส่วนรวม (6%)\n4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย\n- 4.1.1.1 เข้าร่วมกิจกรรมส่วนกลาง ตามเกณฑ์ที่ต้นฉบับเขียนว่า “ไม่น้อยกว่า 7-8 ครั้ง”',
      'เป้าหมาย\n- 4.1.1.1 เข้าร่วมกิจกรรมส่วนกลาง ตามเกณฑ์ “ไม่น้อยกว่า 7-8 ครั้ง”\n'
    )
  ]
};

window.PA_PROFILES['กรรณิการ์ ศรีราณี'] = {
  catalogIds: [],
  customItems: [
    createTopicItem('kannika-1-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.1 มีการบังคับใช้การคัดแยกขยะทุกส่วนงาน/กิจกรรม'),
    createTopicItem('kannika-1-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.2 มีช่องทางการประสานงาน/ระบบติดตามข้อมูลของส่วนงาน,ร้านค้าและกิจกรรมต่างๆ'),
    createTopicItem('kannika-1-3-waste', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.3 (คัดแยกขยะ) ยกระดับการคัดแยก'),
    createTopicItem('kannika-1-4', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.4 ควบคุมการบริหารจัดการจุดพักขยะ'),
    createTopicItem('kannika-1-5', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.5 การจัดการขยะอาคารในการกำกับของกองกายภาพเป็นมาตรฐานเดียวกันทั้งหมดภายในปี 2569'),
    createTopicItem('kannika-1-6', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.6 จัดระบบแทรกกิ้งและตรวจสอบการทิ้งขยะทุกส่วนงาน รวมทั้งขยะจากงานปรับปรุงก่อสร้างของผู้รับเหมา'),
    createTopicItem('kannika-1-3-dx', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.3 (ดิจิทัล) Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data'),
    createTopicItem('kannika-2-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านการผลิตไม้ ภูมิทัศน์ และบริการสถานที่\n2.1 วางแผนควบคุมดูแลขั้นตอนการผลิตพันธ์ไม้ในโครงการ MU GARDEN ให้เพียงพอต่อการใช้งานและการจัดจำหน่าย'),
    createTopicItem('kannika-2-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านการผลิตไม้ ภูมิทัศน์ และบริการสถานที่\n2.2 เป็นผู้ควบคุม กำกับ ดูแล บริษัทผู้รับจ้างในการดูแลบำรุงรักษาภูมิทัศน์ พื้นที่ส่วนกลาง มหาวิทยาลัย'),
    createTopicItem('kannika-2-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านการผลิตไม้ ภูมิทัศน์ และบริการสถานที่\n2.3 กำกับงานรุกขกรรมพื้นที่ส่วนกลางของผู้รับจ้าง'),
    createTopicItem('kannika-2-4-service', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านการผลิตไม้ ภูมิทัศน์ และบริการสถานที่\n2.4 (บริการ) ควบคุมกำกับ งานให้บริการจัดต้นไม้ ประดับตกแต่งสถานที่ในงานพิธีการต่างๆ พร้อมจัดทำเอกสารการจัดซื้อวัสดุต่างๆ ในโครงการ MU GARDEN พร้อมทั้งการเก็บเอกสารเข้าแฟ้ม และการพิมพ์หนังสือราชการต่างๆ'),
    createTopicItem('kannika-2-4-urgent', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านการผลิตไม้ ภูมิทัศน์ และบริการสถานที่\n2.4 (งานเร่งด่วน) ปฏิบัติงานตามภารกิจเร่งด่วน และอื่นๆ ตามที่ได้รับมอบหมาย'),
    createTopicItem('kannika-2-5', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานด้านการผลิตไม้ ภูมิทัศน์ และบริการสถานที่\n2.5 ปฏิบัติงานตามภารกิจเร่งด่วน และอื่นๆ ตามที่ได้รับมอบหมาย'),
    createTopicItem('kannika-3-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n3. งานที่ได้รับมอบหมาย\n3.1 งาน MU–KU เกษตรแฟร์'),
    createTopicItem('kannika-4-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n4. กิจกรรมส่วนกลาง\n4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย')
  ]
};

window.PA_PROFILES['นิรมล กมลยชาติ'] = {
  catalogIds: [],
  customItems: [
    createTopicItem('niramol-1-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.1 สนับสนุนจัดทำระบบมาตรฐานการจัดการอาชีวอนามัยและความปลอดภัย ISO 45001 และได้รับการรับรองมาตรฐาน ISO : 14001'),
    createTopicItem('niramol-1-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.2 “Smart Lean Campus” การปรับปรุงกระบวนการทำงาน (Digital Transformation)'),
    createTopicItem('niramol-1-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.3 สนับสนุนโครงการบริหารจัดการขยะ'),
    createTopicItem('niramol-2-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารจัดการเอกสาร วัสดุ ครุภัณฑ์ และทะเบียนคุม\n2.1 จัดเก็บเอกสารต่าง ๆ ให้เป็นระบบ สามารถสืบค้นติดตามความหน้าเอกสารได้ พร้อมจัดเข้าแฟ้มนำส่งข้อมูลในระบบ Google Forms, Google Sheets'),
    createTopicItem('niramol-2-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารจัดการเอกสาร วัสดุ ครุภัณฑ์ และทะเบียนคุม\n2.2 ปฏิบัติงานระบบสารบรรณอิเล็กทรอนิกส์'),
    createTopicItem('niramol-2-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารจัดการเอกสาร วัสดุ ครุภัณฑ์ และทะเบียนคุม\n2.3 ปฏิบัติหน้าที่บริหารจัดการบันทึกการเบิกจ่ายน้ำมันเชื้อเพลิง'),
    createTopicItem('niramol-2-4', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารจัดการเอกสาร วัสดุ ครุภัณฑ์ และทะเบียนคุม\n2.4 ทำหน้าที่ เบิก-จ่าย วัสดุประจำเดือนที่ใช้ในการปฏิบัติงาน'),
    createTopicItem('niramol-2-5', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารจัดการเอกสาร วัสดุ ครุภัณฑ์ และทะเบียนคุม\n2.5 ทำหน้าที่ตรวจเช็คครุภัณฑ์ประจำปีภายในหน่วยงาน'),
    createTopicItem('niramol-2-6', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารจัดการเอกสาร วัสดุ ครุภัณฑ์ และทะเบียนคุม\n2.6 จัดพิมพ์ ตรวจสอบและแก้ไขหนังสือราชการภายในงานให้ถูกต้องตามหลักเกณฑ์การจัดทำหนังสือราชการมหาวิทยาลัยมหิดล'),
    createTopicItem('niramol-2-7', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารจัดการเอกสาร วัสดุ ครุภัณฑ์ และทะเบียนคุม\n2.7 จัดทำทะเบียนคุมฮิวมัส (ตรวจสอบยอดคงเหลือของปุ๋ยที่ต้องผลิต,บันทึกยอดจำหน่ายปุ๋ยหมัก)'),
    createTopicItem('niramol-2-8', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารจัดการเอกสาร วัสดุ ครุภัณฑ์ และทะเบียนคุม\n2.8 ปฏิบัติงาน รับ-ส่ง หนังสือจากงานภูมิทัศน์และสิ่งแวดล้อมไปส่งกองกายภาพและสิ่งแวดล้อม รวมถึงหน่วยงานต่าง ๆ (ปฏิบัติหน้าที่สำรอง)'),
    createTopicItem('niramol-3-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n3. งานที่ได้รับมอบหมาย\n3.1 งาน Open House เปิดบ้านวิชาการ 2569'),
    createTopicItem('niramol-4-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n4. กิจกรรมส่วนกลาง\n4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย')
  ]
};

window.PA_PROFILES['วรพจน์ เฉลิมกลิ่น'] = {
  catalogIds: [],
  customItems: [
    createTopicItem('worapot-1-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.1 งานด้านสิ่งแวดล้อม Net Zero EcoSystem (Zero Waste to Landfill)'),
    createTopicItem('worapot-1-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.2 จัดทำระบบธนาคารขยะรีไซเคิลเป็นระบบออนไลน์ (Waste Bank Application)'),
    createTopicItem('worapot-1-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.3 โครงการศูนย์บริหารจัดการชีวมวลครบวงจร'),
    createTopicItem('worapot-1-4', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.4 Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้พัฒนาระบบงาน'),
    createTopicItem('worapot-1-5', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.5 Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data'),
    createTopicItem('worapot-1-6', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.6 จัดทำแนวทางการบริหารจัดการจุดพักขยะให้เกิดประสิทธิภาพ'),
    createTopicItem('worapot-2-1-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานโครงการธนาคารขยะรีไซเคิล ฮิวมัส และฐานข้อมูลขยะ\n2.1.1 ปฏิบัติงานโครงการธนาคารขยะรีไซเคิล'),
    createTopicItem('worapot-2-1-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานโครงการธนาคารขยะรีไซเคิล ฮิวมัส และฐานข้อมูลขยะ\n2.1.2 ติดต่อประสานงานร้านรับซื้อขยะรีไซเคิล'),
    createTopicItem('worapot-2-1-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานโครงการธนาคารขยะรีไซเคิล ฮิวมัส และฐานข้อมูลขยะ\n2.1.3 ดำเนินการปรับราคารับซื้อขยะรีไซเคิล'),
    createTopicItem('worapot-2-1-4', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานโครงการธนาคารขยะรีไซเคิล ฮิวมัส และฐานข้อมูลขยะ\n2.1.4 เตรียมเอกสารในการดำเนินโครงการ'),
    createTopicItem('worapot-2-1-5', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานโครงการธนาคารขยะรีไซเคิล ฮิวมัส และฐานข้อมูลขยะ\n2.1.5 จัดบู๊ทธนาคารขยะ ในงาน event ต่างๆ ตามที่ได้รับมอบหมาย'),
    createTopicItem('worapot-2-2-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานโครงการธนาคารขยะรีไซเคิล ฮิวมัส และฐานข้อมูลขยะ\n2.2.1 ส่งตัวอย่างตรวจสอบธาตุอาหารฮิวมัส N,P,K และรายงานผล'),
    createTopicItem('worapot-2-2-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานโครงการธนาคารขยะรีไซเคิล ฮิวมัส และฐานข้อมูลขยะ\n2.2.2 สุ่มตรวจสอบคุณภาพฮิวมัสก่อนใช้งาน'),
    createTopicItem('worapot-2-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานโครงการธนาคารขยะรีไซเคิล ฮิวมัส และฐานข้อมูลขยะ\n2.3 เป็นวิทยากรบรรยายให้ความรู้แก่หน่วยงานที่ขอเข้ามาศึกษาดูงานโครงการธนาคารขยะรีไซเคิลและโครงการปุ๋ยหมัก'),
    createTopicItem('worapot-2-4', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานโครงการธนาคารขยะรีไซเคิล ฮิวมัส และฐานข้อมูลขยะ\n2.4 ตรวจสอบพื้นที่การจัดการขยะงานรับปริญญาปี 2568 รายงานผลและประสานงานผู้เกี่ยวข้อง ให้พื้นที่สะอาดเรียบร้อย'),
    createTopicItem('worapot-2-5', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานโครงการธนาคารขยะรีไซเคิล ฮิวมัส และฐานข้อมูลขยะ\n2.5 การเก็บรวบรวมข้อมูลปริมาณขยะ เพื่อใช้เป็นฐานข้อมูล ของมหาวิทยาลัยในการนำไปใช้ประโยชน์ด้านต่างๆ'),
    createTopicItem('worapot-3-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n3. งานที่ได้รับมอบหมาย\n3.1 บริหารจัดการขยะกิจกรรมพิเศษ'),
    createTopicItem('worapot-4-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n4. กิจกรรมส่วนกลาง\n4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย')
  ]
};

window.PA_PROFILES['วศิน แสวงสุข'] = {
  catalogIds: [],
  customItems: [
    createTopicItem('wasin-1-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.1 สนับสนุนจัดทำระบบมาตรฐานการจัดการอาชีวอนามัยและความปลอดภัย ISO 45001 และได้รับการรับรองมาตรฐาน ISO : 14001'),
    createTopicItem('wasin-1-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.2 “Smart Lean Campus” การปรับปรุงกระบวนการทำงาน (Digital Transformation) /GoogleForms/GoogleSheets ด้านจัดเก็บข้อมูลต่างๆ'),
    createTopicItem('wasin-1-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.3 สนับสนุนโครงการบริหารจัดการขยะ'),
    createTopicItem('wasin-2-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานจ่ายวัสดุ/น้ำมัน เอกสาร ครุภัณฑ์ และยืม-คืนอุปกรณ์\n2.1 ปฏิบัติหน้าที่จ่ายวัสดุ และน้ำมันเชื้อเพลิงตั้งแต่เวลา 08.00–09.00 น. และเวลา 13.00–13.30 น. ของทุกวันทำการ'),
    createTopicItem('wasin-2-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานจ่ายวัสดุ/น้ำมัน เอกสาร ครุภัณฑ์ และยืม-คืนอุปกรณ์\n2.2 ปฏิบัติงาน รับ-ส่ง หนังสือจากงานภูมิทัศน์และสิ่งแวดล้อมไปส่งกองกายภาพและสิ่งแวดล้อม รวมถึงหน่วยงานต่าง ๆ (ปฏิบัติหน้าที่สำรอง)'),
    createTopicItem('wasin-2-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานจ่ายวัสดุ/น้ำมัน เอกสาร ครุภัณฑ์ และยืม-คืนอุปกรณ์\n2.3 ทำหน้าที่ เบิก-จ่าย วัสดุประจำเดือนที่ใช้ในการปฏิบัติงาน'),
    createTopicItem('wasin-2-4', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานจ่ายวัสดุ/น้ำมัน เอกสาร ครุภัณฑ์ และยืม-คืนอุปกรณ์\n2.4 ทำหน้าที่ตรวจเช็คครุภัณฑ์ประจำปีภายในหน่วยงาน'),
    createTopicItem('wasin-2-5', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานจ่ายวัสดุ/น้ำมัน เอกสาร ครุภัณฑ์ และยืม-คืนอุปกรณ์\n2.5 โครงการธนาคารขยะรีไซเคิล'),
    createTopicItem('wasin-2-6', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานจ่ายวัสดุ/น้ำมัน เอกสาร ครุภัณฑ์ และยืม-คืนอุปกรณ์\n2.6 ปฏิบัติหน้าที่ให้บริการยืม-คืน อุปกรณ์ เช่น โต๊ะ เก้าอี้ แก่ผู้ขอรับบริการ ณ อาคารอนุรักษ์สิ่งแวดล้อม'),
    createTopicItem('wasin-3-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n3. งานที่ได้รับมอบหมาย\n3.1 งาน MU-KU เกษตรแฟร์, Open House, พิธีพระราชทานปริญญาบัตร'),
    createTopicItem('wasin-4-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n4. กิจกรรมส่วนกลาง\n4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย')
  ]
};

window.PA_PROFILES['ศราวุธ เนียมหมวด'] = {
  catalogIds: [],
  customItems: [
    createTopicItem('sarawut-n-1-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.1 สนับสนุนจัดทำระบบมาตรฐานการจัดการอาชีวอนามัยและความปลอดภัย ISO 45001 และได้รับการรับรองมาตรฐาน ISO : 14001'),
    createTopicItem('sarawut-n-1-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.2 “Smart Lean Campus” การปรับปรุงกระบวนการทำงาน (Digital Transformation)'),
    createTopicItem('sarawut-n-1-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.3 สนับสนุนโครงการบริหารจัดการขยะ'),
    createTopicItem('sarawut-n-2-1-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานทะเบียนคุม การเงิน/วัสดุ และข้อมูลการผลิต\n2.1.1 ปฏิบัติงานโครงการธนาคารขยะรีไซเคิล'),
    createTopicItem('sarawut-n-2-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานทะเบียนคุม การเงิน/วัสดุ และข้อมูลการผลิต\n2.2 ปฏิบัติงาน รับ-ส่ง หนังสือจากงานภูมิทัศน์และสิ่งแวดล้อมไปส่งกองกายภาพและสิ่งแวดล้อม รวมถึงหน่วยงานต่าง ๆ (ปฏิบัติหน้าที่สำรอง)'),
    createTopicItem('sarawut-n-2-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานทะเบียนคุม การเงิน/วัสดุ และข้อมูลการผลิต\n2.3 ปฏิบัติหน้าที่จ่ายวัสดุ และน้ำมันเชื้อเพลิงตั้งแต่เวลา 08.00–09.00 น. และเวลา 13.00–13.30 น. ของทุกวัน'),
    createTopicItem('sarawut-n-2-4', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานทะเบียนคุม การเงิน/วัสดุ และข้อมูลการผลิต\n2.4 ทำหน้าที่ เบิก-จ่าย วัสดุประจำเดือนที่ใช้ในการปฏิบัติงาน'),
    createTopicItem('sarawut-n-2-5', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานทะเบียนคุม การเงิน/วัสดุ และข้อมูลการผลิต\n2.5 ทำหน้าที่ตรวจเช็คครุภัณฑ์ประจำปีภายในหน่วยงาน'),
    createTopicItem('sarawut-n-2-6', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานทะเบียนคุม การเงิน/วัสดุ และข้อมูลการผลิต\n2.6 รายงานสถานะลูกหนี้เงินยืมประจำเดือนของหน่วยงาน'),
    createTopicItem('sarawut-n-2-7', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานทะเบียนคุม การเงิน/วัสดุ และข้อมูลการผลิต\n2.7 จัดตารางปฏิบัติงานนอกเวลาราชการของหน่วยงานและตรวจสอบเอกสารที่เกี่ยวข้อง'),
    createTopicItem('sarawut-n-2-8-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานทะเบียนคุม การเงิน/วัสดุ และข้อมูลการผลิต\n2.8.1 ตรวจสอบยอดคงเหลือของปุ๋ยที่ต้องผลิต'),
    createTopicItem('sarawut-n-2-8-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานทะเบียนคุม การเงิน/วัสดุ และข้อมูลการผลิต\n2.8.2 บันทึกยอดจำหน่ายปุ๋ยหมัก'),
    createTopicItem('sarawut-n-2-8-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานทะเบียนคุม การเงิน/วัสดุ และข้อมูลการผลิต\n2.8.3 บันทึกยอดผลิตและจำหน่ายน้ำหนักชีวภาพ EM'),
    createTopicItem('sarawut-n-2-8-4', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานทะเบียนคุม การเงิน/วัสดุ และข้อมูลการผลิต\n2.8.4 จัดทำข้อมูลขยะเศษอาหาร'),
    createTopicItem('sarawut-n-3-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n3. งานที่ได้รับมอบหมาย\n3.1 งาน MU-KU เกษตรแฟร์'),
    createTopicItem('sarawut-n-4-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n4. กิจกรรมส่วนกลาง\n4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย')
  ]
};

window.PA_PROFILES['สมพงษ์ พิเชฐบวรกุล'] = {
  catalogIds: [],
  customItems: [
    createTopicItem('sompong-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1. ยกระดับการคัดแยกขยะ'),
    createTopicItem('sompong-1-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.2 Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้พัฒนาระบบงาน'),
    createTopicItem('sompong-1-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.3 Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data'),
    createTopicItem('sompong-2-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานกำกับดูแลภูมิทัศน์และรุกขกรรม\n2.1 เป็นผู้ควบคุมงาน และกำกับ บริษัทผู้รับจ้างในการดูแลบำรุงรักษาภูมิทัศน์พื้นที่สวนส่วนกลางของมหาวิทยาลัยและพื้นที่หอประชุมมหิดลสิทธาคาร'),
    createTopicItem('sompong-2-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานกำกับดูแลภูมิทัศน์และรุกขกรรม\n2.2 วางแผน ควบคุม กำกับ การปฏิบัติงานของเจ้าหน้าที่งานภูมิทัศน์และสิ่งแวดล้อมในการบำรุงรักษาสภาพภูมิทัศน์ในมหาวิทยาลัย'),
    createTopicItem('sompong-2-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานกำกับดูแลภูมิทัศน์และรุกขกรรม\n2.3 งานกำกับการตัดแต่งต้นไม้ยืนต้นตามหลักรุกขกรรมพื้นที่ส่วนกลาง'),
    createTopicItem('sompong-2-4', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานกำกับดูแลภูมิทัศน์และรุกขกรรม\n2.4 ควบคุม กำกับ งานให้บริการจัดต้นไม้เพื่อประดับตกแต่งสถานที่ในงานพิธีการต่างๆ'),
    createTopicItem('sompong-2-5', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานกำกับดูแลภูมิทัศน์และรุกขกรรม\n2.5 ปฏิบัติงานตามภารกิจเร่งด่วน และอื่นๆ ตามที่ได้รับมอบหมาย'),
    createTopicItem('sompong-3-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n3. งานที่ได้รับมอบหมาย\n3.1 งาน MU-KU เกษตรแฟร์'),
    createTopicItem('sompong-3-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n3. งานที่ได้รับมอบหมาย\n3.2 โครงการประกวดสวนมุมสวย'),
    createTopicItem('sompong-4-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n4. กิจกรรมส่วนกลาง\n4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย')
  ]
};

window.PA_PROFILES['อุทัยวรรณ เกิดบุญ'] = {
  catalogIds: [],
  customItems: [
    createTopicItem('uthaiwan-1-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.1 งานด้านสิ่งแวดล้อม Net Zero EcoSystem (Zero Waste to Landfill)'),
    createTopicItem('uthaiwan-1-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.2 จัดทำระบบธนาคารขยะรีไซเคิลเป็นระบบออนไลน์ (Waste Bank Application)'),
    createTopicItem('uthaiwan-1-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.3 โครงการศูนย์บริหารจัดการชีวมวลครบวงจร'),
    createTopicItem('uthaiwan-1-4', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.4 Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้พัฒนาระบบงาน'),
    createTopicItem('uthaiwan-1-5', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.5 Digital Transformation: 1.2 Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data'),
    createTopicItem('uthaiwan-1-6', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลักและระบบข้อมูล\n1.6 ปรับปรุงระบบฐานข้อมูลการจัดการขยะของงานภูมิทัศน์ฯ ให้สอดคล้องกับแนวทางของกองกายภาพฯ'),
    createTopicItem('uthaiwan-2-1-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.1.1 จัดทำหนังสือขออนุมัติหลักการจัดซื้อน้ำมันเชื้อเพลิง (รายปี)'),
    createTopicItem('uthaiwan-2-1-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.1.2 จัดทำเรื่องจ้างเหมาจัดเก็บขยะพื้นที่ส่วนกลาง'),
    createTopicItem('uthaiwan-2-1-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.1.3 จัดทำเรื่องจ้างเหมาจัดเก็บขยะอันตรายชุมชน'),
    createTopicItem('uthaiwan-2-1-4', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.1.4 จัดทำเรื่องจ้างเหมาจัดเก็บมูลฝอยติดเชื้อ'),
    createTopicItem('uthaiwan-2-1-5', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.1.5 จัดทำเรื่องจ้างเหมาจัดเก็บขยะติดเชื้อพื้นที่มหาวิทยาลัยมหิดล'),
    createTopicItem('uthaiwan-2-1-6', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.1.6 ดำเนินการขออนุมัติในหลักการจ้างเหมาบริการด้านการจัดการดูแลการผลิตและบำรุงรักษาพันธุ์ไม้ดอกไม้ประดับ และด้านการจัดการขยะภายในมหาวิทยาลัย (ทดแทนผู้เกษียณ)'),
    createTopicItem('uthaiwan-2-1-7', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.1.7 จัดทำแบบข้อตกลงและประเมินผลการปฏิบัติงานให้กับเจ้าหน้าที่ภูมิทัศน์และสิ่งแวดล้อม (อาคารอนุรักษ์สิ่งแวดล้อม)'),
    createTopicItem('uthaiwan-2-1-8', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.1.8 จัดทำแบบรายงานผลการปฏิบัติงานต่อรอบการประเมิน (อาคารอนุรักษ์สิ่งแวดล้อม)'),
    createTopicItem('uthaiwan-2-1-9', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.1.9 จัดทำแบบติดตามผลการปฏิบัติงานประจำเดือน'),
    createTopicItem('uthaiwan-2-1-10', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.1.10 จัดทำแผนพัฒนารายบุคคล (Individual Development Plan: IDP) ให้กับเจ้าหน้าที่ภูมิทัศน์และสิ่งแวดล้อม (อาคารอนุรักษ์สิ่งแวดล้อม)'),
    createTopicItem('uthaiwan-2-2-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.2.1 ขออนุมัติเบิกเงินหมุนเวียนคืนโครงการ'),
    createTopicItem('uthaiwan-2-2-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.2.2 ขออนุมัติยืมเงินทดรองจ่ายและสัญญายืมเงินต่อ'),
    createTopicItem('uthaiwan-2-2-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.2.3 คีย์ข้อมูลลงระบบ ฝาก – ถอน'),
    createTopicItem('uthaiwan-2-2-4', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.2.4 ติดต่อประสานงานร้านรับซื้อขยะรีไซเคิล'),
    createTopicItem('uthaiwan-2-2-5', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.2.5 ราคารับซื้อขยะรีไซเคิล'),
    createTopicItem('uthaiwan-2-3-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.3.1 ลงบันทึกรายการในทะเบียนคุมอย่างสม่ำเสมอ'),
    createTopicItem('uthaiwan-2-3-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.3.2 รายงานทะเบียนคุมบัญชีหมุนเวียน ตามรอบเวลาที่กองคลังกำหนด'),
    createTopicItem('uthaiwan-2-4-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.4.1 ดำเนินการขออนุมัติจัดซื้อจัดจ้าง (กรณีเร่งด่วน)'),
    createTopicItem('uthaiwan-2-5', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.5 ดำเนินการจัดซื้อจัดจ้างตามงบประมาณเงินรายได้ปี 2569 ที่ได้รับจัดสรร เช่น งานจัดซื้อครุภัณฑ์ และหมวดที่ดินและสิ่งก่อสร้าง'),
    createTopicItem('uthaiwan-2-6-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.6.1 จัดคิวการยืม-คืน อุปกรณ์ต่างๆ'),
    createTopicItem('uthaiwan-2-6-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.6.2 ควบคุมกำกับดูแลงานให้บริการต่างๆ'),
    createTopicItem('uthaiwan-2-6-3', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.6.3 ติดต่อประสานงานกับผู้ขอรับบริการ'),
    createTopicItem('uthaiwan-2-6-4', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.6.4 จัดคิวการให้บริการรถยนต์ของหน่วยงาน'),
    createTopicItem('uthaiwan-2-7-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.7.1 วางแผนและจัดทำข้อมูลการของบประมาณของหน่วยงาน'),
    createTopicItem('uthaiwan-2-7-2', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานบริหารงานทั่วไป งบประมาณ การเงิน และการจัดซื้อจัดจ้าง\n2.7.2 กรอกรายละเอียดของบประมาณตามแบบฟอร์มกองแผนงาน'),
    createTopicItem('uthaiwan-3-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n3. งานที่ได้รับมอบหมาย\n3.1 บริหารจัดการขยะกิจกรรมพิเศษ'),
    createTopicItem('uthaiwan-4-1', 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n4. กิจกรรมส่วนกลาง\n4.1 เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย')
  ]
};

window.PA_STAFF_DIRECTORY.forEach((fullName, index) => {
  if (!window.PA_PROFILES[fullName]) {
    window.PA_PROFILES[fullName] = {
      catalogIds: [...STANDARD_BASELINE_CATALOG_IDS],
      customItems: [
        createTopicItem(
          `custom-${index + 1}-1`,
          `ภาระงานตามข้อตกลงการปฏิบัติงาน\n2. งานเฉพาะตำแหน่ง / งานที่ได้รับมอบหมายเพิ่มเติม\n2.1 ปฏิบัติงานตามภาระงานประจำของ ${fullName}`
        )
      ]
    };
  }
});
const SHEET_SPREADSHEET_ID = '1uLeX1WF84RRZgBgpOAcYNFzBtvp2xMnLQnld879hrrc';
const SHEET_PA_REPORTS_GID = '385620093';
const SHEET_POSITIONS_GID = '481879025';
const SHEET_CACHE_STORAGE_KEY = 'mu_pa_report_v4::pa_reports_cache';
const POSITIONS_CACHE_STORAGE_KEY = 'mu_pa_report_v4::staff_positions_cache';

const EVALUATOR_NAME = 'นายมนัสชาย ประเดิมชัย';
const EVALUATOR_POSITION = 'หัวหน้างานภูมิทัศน์และสิ่งแวดล้อม';
const MAX_IMAGES_PER_PAGE = 6;

const THAI_MONTHS = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม'
];

const THAI_MONTH_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.'
];

const FALLBACK_DEFAULT_ITEMS = [
  {
    id: 'fallback-1',
    type: 'topic',
    task: 'ภาระงานตามข้อตกลงการปฏิบัติงาน\n1. งานตามภาระงานหลัก',
    progress: 'เป้าหมาย\n',
    obstacle: '',
    includeSignature: true
  }
];

let appState = {
  assessee: 'ธีรพงษ์ การะเกตุ',
  monthValue: '2026-11',
  items: [],
  sheetRecords: [],
  staffPositions: {}
};

let popupActiveIndex = -1;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function setSyncStatus(text) {
  const el = document.getElementById('sheet-sync-status');
  if (el) {
    el.textContent = text;
  }
}

function normalizeNameForMatch(name) {
  return String(name ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function isManaschaiAssessee(name) {
  const norm = normalizeNameForMatch(name)
    .replace(/^(นาย|นาง|นางสาว)\s+/i, '')
    .trim();
  return norm === normalizeNameForMatch('มนัสชาย ประเดิมชัย');
}

function getStaffDirectory() {
  const baseList =
    Array.isArray(window.PA_STAFF_DIRECTORY) && window.PA_STAFF_DIRECTORY.length > 0
      ? [...window.PA_STAFF_DIRECTORY]
      : ['ธีรพงษ์ การะเกตุ'];

  const positionNames = Object.keys(appState.staffPositions || {}).filter(Boolean);
  const sheetNames = Array.from(
    new Set(
      (appState.sheetRecords || [])
        .map((r) => String(r.personName || '').trim())
        .filter(Boolean)
    )
  );

  const merged = [...baseList];
  [...positionNames, ...sheetNames].forEach((name) => {
    if (!merged.some((existing) => normalizeNameForMatch(existing) === normalizeNameForMatch(name))) {
      merged.push(name);
    }
  });
  return merged;
}

function getPositionForPerson(personName) {
  const cleanName = String(personName ?? '').trim();
  if (!cleanName) return '';

  const globalMap =
    window.PA_STAFF_POSITIONS && typeof window.PA_STAFF_POSITIONS === 'object'
      ? window.PA_STAFF_POSITIONS
      : {};

  const combined = {
    ...globalMap,
    ...(appState.staffPositions || {})
  };

  if (combined[cleanName]) {
    return String(combined[cleanName]).trim();
  }

  const targetNorm = normalizeNameForMatch(cleanName);
  const matchedKey = Object.keys(combined).find(
    (k) => normalizeNameForMatch(k) === targetNorm
  );
  if (matchedKey) {
    return String(combined[matchedKey] || '').trim();
  }

  const profilePos = (window.PA_PROFILES || {})[cleanName]?.position || '';
  return String(profilePos).trim();
}

function extractTopicCodeFromItem(item) {
  const rawId = String(item?.id || '').toLowerCase();
  const taskText = String(item?.task || '');

  const lines = taskText.split('\n').map((l) => l.trim());
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('-')) continue;
    const mainTopicMatch = line.match(/^(\d+\.\d+)\b/);
    if (mainTopicMatch) {
      return mainTopicMatch[1];
    }
  }

  const idMatch = rawId.match(/-(\d+(?:-\d+)+)(?:-cont)?$/);
  if (idMatch) {
    const parts = idMatch[1].split('-');
    return parts.slice(0, 2).join('.');
  }

  return '';
}

function normalizeTopicCodeString(rawCode) {
  const code = String(rawCode ?? '').trim();
  if (!code) return '';
  if (/^\d+\.\d+(?:\.\d+)?$/.test(code)) {
    const segs = code.split('.');
    return segs.length >= 2 ? `${segs[0]}.${segs[1]}` : code;
  }
  if (/^\d+$/.test(code)) {
    if (code === '3') return '3.1';
    if (code === '4') return '4.1';
    return code;
  }
  return code;
}

function isNonLandscapeOrOffTopicRecord(rec) {
  const text = `${rec?.topicCode || ''} ${rec?.taskDetail || ''}`.toLowerCase();
  return (
    text.includes('muve bus') ||
    text.includes('รถบัส') ||
    text.includes('ของหาย') ||
    text.includes('ของพบ') ||
    text.includes('แจ้งของหาย')
  );
}

function resolveManaschaiTopicCode(rec) {
  const detail = String(rec?.taskDetail || '').trim();
  const lower = detail.toLowerCase();
  const explicitMatch = detail.match(/\b([1-4]\.[1-7])(?:\.\d+)?\b/);
  const explicitCode = explicitMatch ? explicitMatch[1] : '';

  if (
    lower.includes('กิจกรรมส่วนกลาง') ||
    lower.includes('งานส่วนกลาง') ||
    lower.includes('ร่วมกิจกรรม') ||
    lower.includes('จิตอาสา') ||
    lower.includes('ปลูกต้นไม้ร่วม') ||
    lower.includes('เดิน-วิ่ง') ||
    lower.includes('วันสำคัญ') ||
    explicitCode === '4.1'
  ) {
    return '4.1';
  }

  if (
    lower.includes('กิจกรรมพิเศษ') ||
    lower.includes('อีเวนต์') ||
    lower.includes('event') ||
    lower.includes('เกษตรแฟร์') ||
    lower.includes('open house') ||
    lower.includes('รับปริญญา') ||
    lower.includes('พิธีพระราชทานปริญญาบัตร') ||
    lower.includes('งานพิเศษ') ||
    explicitCode === '3.1'
  ) {
    return '3.1';
  }

  if (
    lower.includes('outsource') ||
    lower.includes('out source') ||
    lower.includes('ผู้รับจ้าง') ||
    lower.includes('สนามหญ้า') ||
    lower.includes('ตัดหญ้า') ||
    lower.includes('รุกขกรรม') ||
    lower.includes('ตัดแต่งต้นไม้') ||
    lower.includes('ตัดแต่งกิ่ง') ||
    explicitCode === '2.6'
  ) {
    return '2.6';
  }

  if (
    lower.includes('เพาะชำ') ||
    lower.includes('mu garden') ||
    lower.includes('ไม้กระถาง') ||
    lower.includes('ไม้ดอก') ||
    lower.includes('ไม้ประดับ') ||
    lower.includes('สวนแนวตั้ง') ||
    lower.includes('พันธุ์ไม้') ||
    explicitCode === '2.5'
  ) {
    return '2.5';
  }

  if (
    lower.includes('ตกแต่งต้นไม้') ||
    lower.includes('จัดต้นไม้') ||
    lower.includes('ประดับต้นไม้') ||
    lower.includes('ดอกไม้พิธี') ||
    explicitCode === '2.3'
  ) {
    return '2.3';
  }

  if (
    lower.includes('จัดโต๊ะ') ||
    lower.includes('เก้าอี้') ||
    lower.includes('ยืม-คืน') ||
    lower.includes('ยืมคืน') ||
    lower.includes('ขนย้ายอุปกรณ์') ||
    lower.includes('บริการสถานที่') ||
    explicitCode === '2.2'
  ) {
    return '2.2';
  }

  if (
    lower.includes('waste bank') ||
    lower.includes('ธนาคารขยะออนไลน์') ||
    lower.includes('ระบบธนาคารขยะ') ||
    explicitCode === '1.2'
  ) {
    return '1.2';
  }

  if (
    lower.includes('ชีวมวล') ||
    lower.includes('เศษไม้') ||
    lower.includes('ใบไม้') ||
    lower.includes('บดย่อย') ||
    lower.includes('เศษอาหาร') ||
    explicitCode === '1.3'
  ) {
    return '1.3';
  }

  if (
    lower.includes('ปุ๋ยหมัก') ||
    lower.includes('ฮิวมัส') ||
    lower.includes('น้ำหมัก') ||
    lower.includes('em') ||
    lower.includes('ธนาคารขยะ') ||
    lower.includes('รีไซเคิล') ||
    explicitCode === '2.4'
  ) {
    return '2.4';
  }

  if (
    lower.includes('ชั่งน้ำหนัก') ||
    lower.includes('ขยะส่งออก') ||
    lower.includes('สิทธิ์ผู้ทิ้ง') ||
    lower.includes('คู่มือจุดพักขยะ') ||
    explicitCode === '1.4'
  ) {
    return '1.4';
  }

  if (
    lower.includes('จุดพักขยะ') ||
    lower.includes('ล้างจุดพักขยะ') ||
    lower.includes('เก็บขยะ') ||
    lower.includes('กวาดถนน') ||
    lower.includes('ขยะมูลฝอย') ||
    explicitCode === '2.7'
  ) {
    return '2.7';
  }

  if (
    lower.includes('คัดแยกขยะ') ||
    lower.includes('แยกขยะ') ||
    lower.includes('ยกระดับการคัดแยก') ||
    explicitCode === '1.1'
  ) {
    return '1.1';
  }

  if (
    lower.includes('oppe work data') ||
    lower.includes('ฐานข้อมูล') ||
    lower.includes('สถิติ') ||
    lower.includes('ระบบข้อมูล') ||
    lower.includes('แทรกกิ้ง') ||
    lower.includes('digital transformation') ||
    explicitCode === '1.5' ||
    explicitCode === '1.6'
  ) {
    return explicitCode || '1.5';
  }

  if (explicitCode) {
    return explicitCode;
  }

  return '2.1';
}

function extractTopicCodeFromSheetRecord(rec, assesseeName = '') {
  const topicCodeRaw = rec?.topicCode;
  const taskDetailRaw = rec?.taskDetail;

  if (normalizeNameForMatch(assesseeName) === normalizeNameForMatch('มนัสชาย ประเดิมชัย')) {
    return resolveManaschaiTopicCode(rec);
  }

  const normalized = normalizeTopicCodeString(topicCodeRaw);
  if (/^\d+\.\d+$/.test(normalized)) {
    return normalized;
  }

  const detail = String(taskDetailRaw ?? '').trim();
  const detailMatch = detail.match(/\b(\d+\.\d+)(?:\.\d+)?\b/);
  if (detailMatch) {
    return detailMatch[1];
  }
  return normalized;
}

function normalizeYearToGregorian(rawYear) {
  const yNum = parseInt(String(rawYear ?? '').trim(), 10);
  if (Number.isNaN(yNum)) return 2026;
  if (yNum < 100) {
    const fullBe = 2500 + yNum;
    return fullBe > 2400 ? fullBe - 543 : fullBe;
  }
  return yNum > 2400 ? yNum - 543 : yNum;
}

function parseDateStringToTimestamp(dateStr) {
  const raw = String(dateStr ?? '').trim();
  if (!raw) return Number.POSITIVE_INFINITY;

  const isoMatch = raw.match(/\b(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b/);
  if (isoMatch) {
    const y = normalizeYearToGregorian(isoMatch[1]);
    const m = parseInt(isoMatch[2], 10) - 1;
    const d = parseInt(isoMatch[3], 10);
    return new Date(y, m, d).getTime();
  }

  const dmyMatch = raw.match(/\b(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})\b/);
  if (dmyMatch) {
    const d = parseInt(dmyMatch[1], 10);
    const m = parseInt(dmyMatch[2], 10) - 1;
    const y = normalizeYearToGregorian(dmyMatch[3]);
    return new Date(y, m, d).getTime();
  }

  const fullMonthIdx = THAI_MONTHS.findIndex((mName) => raw.includes(mName));
  if (fullMonthIdx !== -1) {
    const dayMatch = raw.match(/(?:วันที่\s*)?(\d{1,2})\s+(?:มกราคม|กุมภาพันธ์|มีนาคม|เมษายน|พฤษภาคม|มิถุนายน|กรกฎาคม|สิงหาคม|กันยายน|ตุลาคม|พฤศจิกายน|ธันวาคม)/);
    const d = dayMatch ? parseInt(dayMatch[1], 10) : 1;
    const yearMatch = raw.match(/(?:พ\.?\s*ศ\.?\s*)?(\d{4})/);
    const y = yearMatch ? normalizeYearToGregorian(yearMatch[1]) : 2026;
    return new Date(y, fullMonthIdx, d).getTime();
  }

  const shortMonthIdx = THAI_MONTH_SHORT.findIndex((mShort) => raw.includes(mShort));
  if (shortMonthIdx !== -1) {
    const shortName = THAI_MONTH_SHORT[shortMonthIdx].replace(/\./g, '\\.');
    const dayMatch = raw.match(new RegExp(`(?:วันที่\\s*)?(\\d{1,2})\\s*${shortName}`));
    const d = dayMatch ? parseInt(dayMatch[1], 10) : 1;
    const yearMatch = raw.match(new RegExp(`${shortName}\\s*\\.?\\s*(\\d{2,4})`));
    const y = yearMatch ? normalizeYearToGregorian(yearMatch[1]) : 2026;
    return new Date(y, shortMonthIdx, d).getTime();
  }

  return Number.POSITIVE_INFINITY;
}

function extractDateTimestampFromDetail(detailText) {
  const text = String(detailText ?? '').trim();
  if (!text) return Number.POSITIVE_INFINITY;

  const explicitDatePhrase = text.match(
    /วันที่\s*\d{1,2}(?:\s*(?:มกราคม|กุมภาพันธ์|มีนาคม|เมษายน|พฤษภาคม|มิถุนายน|กรกฎาคม|สิงหาคม|กันยายน|ตุลาคม|พฤศจิกายน|ธันวาคม|ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)\s*(?:พ\.ศ\.|\.)?\s*\d{2,4}|[-/]\d{1,2}[-/]\d{2,4})/i
  );
  if (explicitDatePhrase) {
    const ts = parseDateStringToTimestamp(explicitDatePhrase[0]);
    if (Number.isFinite(ts)) return ts;
  }

  return parseDateStringToTimestamp(text);
}

function parseThaiOrIsoDateToYearMonth(dateStr) {
  const raw = String(dateStr ?? '').trim();
  if (!raw) return '';

  const isoMatch = raw.match(/\b(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b/);
  if (isoMatch) {
    const y = normalizeYearToGregorian(isoMatch[1]);
    const m = String(parseInt(isoMatch[2], 10)).padStart(2, '0');
    return `${y}-${m}`;
  }

  const dmyMatch = raw.match(/\b(\d{1,2})[-/](\d{1,2})[-/](\d{4})\b/);
  if (dmyMatch) {
    const m = String(parseInt(dmyMatch[2], 10)).padStart(2, '0');
    const y = normalizeYearToGregorian(dmyMatch[3]);
    return `${y}-${m}`;
  }

  const monthIdx = THAI_MONTHS.findIndex((mName) => raw.includes(mName));
  if (monthIdx !== -1) {
    const yearMatch = raw.match(/(?:พ\.?\s*ศ\.?\s*)?(\d{4})/);
    if (yearMatch) {
      const gregorianYear = normalizeYearToGregorian(yearMatch[1]);
      const mStr = String(monthIdx + 1).padStart(2, '0');
      return `${gregorianYear}-${mStr}`;
    }
  }

  return '';
}

function extractDriveFileId(urlOrId) {
  const val = String(urlOrId ?? '').trim();
  if (!val) return '';

  const idParam = val.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (idParam) return idParam[1];

  const pathMatch = val.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
  if (pathMatch) return pathMatch[1];

  const ucMatch = val.match(/id=([a-zA-Z0-9_-]{10,})/);
  if (ucMatch) return ucMatch[1];

  if (/^[a-zA-Z0-9_-]{20,}$/.test(val)) {
    return val;
  }

  return '';
}

function getEvidenceDedupeKey(rawEvidence) {
  const val = String(rawEvidence ?? '').trim();
  if (!val) return '';

  const driveId = extractDriveFileId(val);
  if (driveId) {
    return `drive:${driveId}`;
  }

  return `raw:${val.toLowerCase()}`;
}

function buildDirectImageUrl(rawEvidence) {
  const val = String(rawEvidence ?? '').trim();
  if (!val) return '';

  const driveId = extractDriveFileId(val);
  if (driveId) {
    return `https://lh3.googleusercontent.com/d/${driveId}=w1000`;
  }

  if (/^https?:\/\//i.test(val) && /\.(png|jpe?g|gif|webp|bmp)(\?.*)?$/i.test(val)) {
    return val;
  }

  return '';
}

function normalizeTextKey(text) {
  return String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function cleanDescriptionOnly(rec) {
  let text = String(rec?.taskDetail ?? '').trim();
  text = text.replace(/^\s*\[?\d+(?:\.\d+)*\]?\s*[-–—:.\s]*/g, '').trim();
  text = text.replace(/(\r?\n)+/g, ' ').replace(/\s+/g, ' ').trim();
  text = text.replace(/^[-–—•·]\s*/, '').trim();

  const reporter = String(rec?.personName ?? '').trim();
  if (reporter) {
    const firstName = reporter.split(/\s+/)[0];
    if (firstName && text.startsWith(`${firstName} `)) {
      text = text.slice(firstName.length).trim();
    }
  }

  return text;
}

function formatCleanDate(rawDate) {
  return String(rawDate ?? '')
    .replace(/:\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function dedupeLogsForItem(logs) {
  if (!Array.isArray(logs)) return [];
  const seen = new Set();
  const uniqueLogs = [];

  logs.forEach((rec, orderIdx) => {
    const desc = cleanDescriptionOnly(rec);
    const dateVal = formatCleanDate(rec.workDate || rec.timestamp);
    if (!desc && !String(rec?.evidence ?? '').trim()) return;

    const key = [
      normalizeTextKey(dateVal),
      normalizeTextKey(desc),
      getEvidenceDedupeKey(rec.evidence)
    ].join('|');

    if (seen.has(key)) return;
    seen.add(key);

    const detailDateTs = extractDateTimestampFromDetail(desc);
    const recordDateTs = parseDateStringToTimestamp(dateVal);
    const sortTime = Number.isFinite(detailDateTs) ? detailDateTs : recordDateTs;

    uniqueLogs.push({
      ...rec,
      cleanDate: dateVal,
      cleanDetail: desc,
      sortTime,
      _orderIdx: orderIdx
    });
  });

  uniqueLogs.sort((a, b) => {
    const aTime = Number.isFinite(a.sortTime) ? a.sortTime : Number.POSITIVE_INFINITY;
    const bTime = Number.isFinite(b.sortTime) ? b.sortTime : Number.POSITIVE_INFINITY;
    if (aTime !== bTime) {
      return aTime - bTime;
    }
    return a._orderIdx - b._orderIdx;
  });

  return uniqueLogs;
}

function extractMediaFromLogs(logs) {
  const imagesByKey = new Map();
  const links = new Set();
  const captionedLogs = new Set();

  for (const rec of Array.isArray(logs) ? logs : []) {
    const rawEvidence = String(rec.evidence ?? '').trim();
    const key = getEvidenceDedupeKey(rawEvidence);
    if (!key) continue;

    const url = buildDirectImageUrl(rawEvidence);
    if (url) {
      if (!imagesByKey.has(key)) imagesByKey.set(key, { url, captions: new Set() });
      const detail = rec.cleanDetail ?? cleanDescriptionOnly(rec);
      if (detail) {
        const date = rec.cleanDate ?? formatCleanDate(rec.workDate || rec.timestamp);
        imagesByKey.get(key).captions.add([date, detail].filter(Boolean).join(' '));
        captionedLogs.add(rec);
      }
    } else if (/^https?:\/\//i.test(rawEvidence)) {
      links.add(rawEvidence);
    }
  }

  return { uniqueImages: [...imagesByKey.values()], uniqueLinks: [...links], captionedLogs };
}

function getMatchingSheetRecords(personName, monthValue) {
  const targetName = normalizeNameForMatch(personName);
  const targetMonth = String(monthValue ?? '').trim();
  if (!targetName || !Array.isArray(appState.sheetRecords)) return [];

  const isManaschai = targetName === normalizeNameForMatch('มนัสชาย ประเดิมชัย');

  const matchesMonth = (rec) => {
    if (!targetMonth) return true;
    const recYm =
      parseThaiOrIsoDateToYearMonth(rec.workDate) ||
      parseThaiOrIsoDateToYearMonth(rec.timestamp);
    return !recYm || recYm === targetMonth;
  };

  if (isManaschai) {
    const teamInMonth = appState.sheetRecords.filter(
      (rec) => matchesMonth(rec) && !isNonLandscapeOrOffTopicRecord(rec)
    );
    if (teamInMonth.length > 0) {
      return teamInMonth;
    }
    return appState.sheetRecords.filter((rec) => !isNonLandscapeOrOffTopicRecord(rec));
  }

  const byPersonAndMonth = appState.sheetRecords.filter((rec) => {
    const recName = normalizeNameForMatch(rec.personName);
    if (recName !== targetName) return false;
    return matchesMonth(rec);
  });

  if (byPersonAndMonth.length === 0) {
    return appState.sheetRecords.filter(
      (rec) => normalizeNameForMatch(rec.personName) === targetName
    );
  }

  return byPersonAndMonth;
}

function buildItemsForPerson(personName) {
  const catalog = window.PA_CATALOG || {};
  const profiles = window.PA_PROFILES || {};
  const profile = profiles[personName];

  const items = [];

  if (profile && Array.isArray(profile.catalogIds)) {
    profile.catalogIds.forEach((catId) => {
      const base = catalog[catId];
      if (base) {
        items.push({
          ...base,
          id: `${personName}__${base.id}`,
          isSupervisorEvidenceMode: Boolean(profile.isSupervisorEvidenceMode)
        });
      }
    });
  }

  if (profile && Array.isArray(profile.customItems)) {
    profile.customItems.forEach((custom) => {
      items.push({
        ...custom,
        id: `${personName}__${custom.id}`,
        isSupervisorEvidenceMode: Boolean(profile.isSupervisorEvidenceMode)
      });
    });
  }

  if (items.length === 0) {
    return JSON.parse(JSON.stringify(FALLBACK_DEFAULT_ITEMS));
  }

  items.forEach((item, idx) => {
    item.includeSignature = idx === items.length - 1;
  });

  return items;
}

function mergeSheetDataIntoItems(baseItems, personName, monthValue) {
  const records = getMatchingSheetRecords(personName, monthValue);
  const profile = (window.PA_PROFILES || {})[personName] || {};
  const isSupervisorEvidenceMode = Boolean(profile.isSupervisorEvidenceMode);

  const cloned = baseItems.map((it) => ({
    ...it,
    sheetLogs: [],
    isSupervisorEvidenceMode: Boolean(it.isSupervisorEvidenceMode || isSupervisorEvidenceMode)
  }));

  if (!records || records.length === 0) {
    return cloned;
  }

  const extraByCode = new Map();

  records.forEach((rec) => {
    const recCode = extractTopicCodeFromSheetRecord(rec, personName);
    let targetItem = cloned.find((it) => extractTopicCodeFromItem(it) === recCode);

    if (!targetItem && recCode) {
      targetItem = cloned.find((it) => extractTopicCodeFromItem(it).startsWith(`${recCode}.`));
    }

    if (!targetItem && isSupervisorEvidenceMode) {
      targetItem = cloned.find((it) => extractTopicCodeFromItem(it) === '2.1');
    }

    if (targetItem) {
      targetItem.sheetLogs.push(rec);
    } else {
      const keyCode = recCode || 'other';
      if (!extraByCode.has(keyCode)) {
        extraByCode.set(keyCode, []);
      }
      extraByCode.get(keyCode).push(rec);
    }
  });

  cloned.forEach((it) => {
    it.sheetLogs = dedupeLogsForItem(it.sheetLogs);
  });

  if (extraByCode.size > 0) {
    cloned.forEach((it) => {
      it.includeSignature = false;
    });

    extraByCode.forEach((recs, codeKey) => {
      const uniqueRecs = dedupeLogsForItem(recs);
      const firstDetail = uniqueRecs[0]?.cleanDetail || uniqueRecs[0]?.taskDetail || 'งานตามที่บันทึกในระบบ';
      cloned.push({
        id: `${personName}__sheet-extra-${codeKey}`,
        type: 'topic',
        task: `ภาระงานตามข้อตกลงการปฏิบัติงาน\nงานที่บันทึกเพิ่มเติมจากชีท\n${firstDetail}`,
        progress: '',
        obstacle: '',
        sheetLogs: uniqueRecs,
        isSupervisorEvidenceMode,
        includeSignature: false
      });
    });

    if (cloned.length > 0) {
      cloned[cloned.length - 1].includeSignature = true;
    }
  }

  return cloned;
}

function getStorageKey(assessee, monthValue) {
  const safePerson = (assessee || 'default').trim() || 'default';
  const safeMonth = (monthValue || '2026-11').trim() || '2026-11';
  return `mu_pa_report_v4::${safePerson}::${safeMonth}`;
}

function persistState() {
  try {
    const profile = (window.PA_PROFILES || {})[appState.assessee] || {};
    const key = getStorageKey(appState.assessee, appState.monthValue);
    if (!profile.forceProfileOverride) {
      const serializableItems = (appState.items || []).map(
        ({ sheetLogs, isSupervisorEvidenceMode, progressHtml, ...rest }) => rest
      );
      localStorage.setItem(key, JSON.stringify(serializableItems));
    } else {
      localStorage.removeItem(key);
    }
    localStorage.setItem(
      'mu_pa_report_v4::last_meta',
      JSON.stringify({
        assessee: appState.assessee,
        monthValue: appState.monthValue
      })
    );
  } catch (_err) {
    // ข้ามหากเบราว์เซอร์ไม่อนุญาตให้เข้าถึง localStorage
  }
}

function loadItemsForCurrentSelection() {
  let baseItems = buildItemsForPerson(appState.assessee);
  const profile = (window.PA_PROFILES || {})[appState.assessee] || {};
  const key = getStorageKey(appState.assessee, appState.monthValue);

  try {
    if (profile.forceProfileOverride) {
      localStorage.removeItem(key);
    } else {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          baseItems = parsed;
        }
      }
    }
  } catch (_err) {
    // ใช้ข้อมูลตั้งต้นแทนหากอ่าน localStorage ไม่ได้
  }
  appState.items = mergeSheetDataIntoItems(baseItems, appState.assessee, appState.monthValue);
}

function restoreLastSelection() {
  try {
    const rawMeta = localStorage.getItem('mu_pa_report_v4::last_meta');
    if (rawMeta) {
      const meta = JSON.parse(rawMeta);
      if (meta && typeof meta === 'object') {
        if (typeof meta.assessee === 'string' && meta.assessee.trim()) {
          appState.assessee = meta.assessee.trim();
        }
        if (typeof meta.monthValue === 'string' && meta.monthValue) {
          appState.monthValue = meta.monthValue;
        }
      }
    }

    const cachedSheet = localStorage.getItem(SHEET_CACHE_STORAGE_KEY);
    if (cachedSheet) {
      const parsedSheet = JSON.parse(cachedSheet);
      if (Array.isArray(parsedSheet) && parsedSheet.length > 0) {
        appState.sheetRecords = parsedSheet;
      }
    }

    const cachedPositions = localStorage.getItem(POSITIONS_CACHE_STORAGE_KEY);
    if (cachedPositions) {
      const parsedPos = JSON.parse(cachedPositions);
      if (parsedPos && typeof parsedPos === 'object') {
        appState.staffPositions = parsedPos;
      }
    }
  } catch (_err) {
    // ใช้ค่าเริ่มต้น
  }
  loadItemsForCurrentSelection();
}

function parseSheetRows(rowsMatrix) {
  if (!Array.isArray(rowsMatrix) || rowsMatrix.length === 0) return [];

  let startIdx = 0;
  const firstRowJoined = (rowsMatrix[0] || []).join(' ');
  if (
    firstRowJoined.includes('รหัสหัวข้อ') ||
    firstRowJoined.includes('รายละเอียดงาน') ||
    firstRowJoined.includes('ชื่อ-นามสกุล')
  ) {
    startIdx = 1;
  }

  const parsed = [];
  for (let i = startIdx; i < rowsMatrix.length; i++) {
    const row = rowsMatrix[i] || [];
    const timestamp = String(row[0] ?? '').trim();
    const workDate = String(row[1] ?? '').trim();
    const topicCode = String(row[2] ?? '').trim();
    const taskDetail = String(row[3] ?? '').trim();
    const evidence = String(row[4] ?? '').trim();
    const personName = String(row[5] ?? '').trim();

    if (!personName && !taskDetail && !topicCode) continue;

    parsed.push({
      timestamp,
      workDate,
      topicCode,
      taskDetail,
      evidence,
      personName
    });
  }
  return parsed;
}

function extractPositionsMapFromMatrix(matrix, headers = []) {
  if (!Array.isArray(matrix) || matrix.length === 0) return {};

  const hasHeaders = Array.isArray(headers) && headers.some(Boolean);
  let nameIdx = hasHeaders
    ? headers.findIndex((h) => h.includes('ชื่อ') || h.includes('ผู้รับการประเมิน'))
    : -1;
  let posIdx = hasHeaders
    ? headers.findIndex((h) => h.includes('ตำแหน่ง'))
    : -1;

  let startIdx = 0;
  if (nameIdx === -1 || posIdx === -1) {
    for (let i = 0; i < Math.min(matrix.length, 3); i++) {
      const r = matrix[i] || [];
      const nCol = r.findIndex((c) => String(c).includes('ชื่อ') || String(c).includes('ผู้รับการประเมิน'));
      const pCol = r.findIndex((c) => String(c).includes('ตำแหน่ง'));
      if (nCol !== -1 && pCol !== -1) {
        nameIdx = nCol;
        posIdx = pCol;
        startIdx = i + 1;
        break;
      }
    }
  } else {
    const firstJoined = (matrix[0] || []).join(' ');
    if (firstJoined.includes('ชื่อ') || firstJoined.includes('ตำแหน่ง')) {
      startIdx = 1;
    }
  }

  if (nameIdx === -1) nameIdx = 0;
  if (posIdx === -1) posIdx = 1;

  const map = {};
  for (let i = startIdx; i < matrix.length; i++) {
    const row = matrix[i] || [];
    const rawName = String(row[nameIdx] ?? '').replace(/^\d+\.\s*/, '').trim();
    const rawPos = String(row[posIdx] ?? '').trim();
    if (!rawName || !rawPos) continue;
    if (rawName.includes('ชื่อ') && rawPos.includes('ตำแหน่ง')) continue;
    map[rawName] = rawPos;
  }
  return map;
}

function parseGvizPositionsText(rawText) {
  const text = String(rawText ?? '').trim();
  const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);?\s*$/);
  if (!match) return null;

  const json = JSON.parse(match[1]);
  const cols = json?.table?.cols || [];
  const rows = json?.table?.rows || [];
  const headers = cols.map((c) => String(c.label || '').trim());

  const matrix = rows.map((r) => {
    const cells = r.c || [];
    return cells.map((cell) => {
      if (!cell) return '';
      return cell.f !== undefined && cell.f !== null ? String(cell.f) : String(cell.v ?? '');
    });
  });

  return extractPositionsMapFromMatrix(matrix, headers);
}

function parseGvizResponseText(rawText) {
  const text = String(rawText ?? '').trim();
  const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);?\s*$/);
  if (!match) return null;

  const json = JSON.parse(match[1]);
  const cols = json?.table?.cols || [];
  const rows = json?.table?.rows || [];

  const headers = cols.map((c) => String(c.label || '').trim());
  const hasExplicitHeaders = headers.some(Boolean);

  const findColIdx = (candidates, fallbackIdx) => {
    if (!hasExplicitHeaders) return fallbackIdx;
    const found = headers.findIndex((h) => candidates.some((cand) => h.includes(cand)));
    return found !== -1 ? found : fallbackIdx;
  };

  const idxTimestamp = findColIdx(['วันเวลาบันทึก'], 0);
  const idxWorkDate = findColIdx(['วันที่ปฏิบัติงาน'], 1);
  const idxTopicCode = findColIdx(['รหัสหัวข้อ'], 2);
  const idxTaskDetail = findColIdx(['รายละเอียดงาน'], 3);
  const idxEvidence = findColIdx(['รหัสไฟล์ภาพหลักฐาน', 'รูปภาพ', 'หลักฐาน'], 4);
  const idxPersonName = findColIdx(['ชื่อ-นามสกุล', 'ชื่อผู้รับการประเมิน', 'ชื่อ'], 5);

  const matrix = rows.map((r) => {
    const cells = r.c || [];
    const readCell = (idx) => {
      const cell = cells[idx];
      if (!cell) return '';
      return cell.f !== undefined && cell.f !== null ? String(cell.f) : String(cell.v ?? '');
    };
    return [
      readCell(idxTimestamp),
      readCell(idxWorkDate),
      readCell(idxTopicCode),
      readCell(idxTaskDetail),
      readCell(idxEvidence),
      readCell(idxPersonName)
    ];
  });

  return parseSheetRows(matrix);
}

function parseCsvMatrix(csvText) {
  const rows = [];
  let currentRow = [];
  let currentVal = '';
  let inQuotes = false;

  const str = String(csvText ?? '');
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const next = str[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentVal += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentVal += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentVal);
      currentVal = '';
    } else if (ch === '\r' && next === '\n') {
      currentRow.push(currentVal);
      rows.push(currentRow);
      currentRow = [];
      currentVal = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      currentRow.push(currentVal);
      rows.push(currentRow);
      currentRow = [];
      currentVal = '';
    } else {
      currentVal += ch;
    }
  }
  if (currentVal.length > 0 || currentRow.length > 0) {
    currentRow.push(currentVal);
    rows.push(currentRow);
  }
  return rows;
}

function parseCsvText(csvText) {
  return parseSheetRows(parseCsvMatrix(csvText));
}

async function fetchStaffPositionsFromSheet() {
  const gvizPosUrl = `https://docs.google.com/spreadsheets/d/${SHEET_SPREADSHEET_ID}/gviz/tq?tqx=out:json&gid=${SHEET_POSITIONS_GID}`;
  const csvPosUrl = `https://docs.google.com/spreadsheets/d/${SHEET_SPREADSHEET_ID}/export?format=csv&gid=${SHEET_POSITIONS_GID}`;

  try {
    const res = await fetch(gvizPosUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const txt = await res.text();
    const map = parseGvizPositionsText(txt);
    if (map && Object.keys(map).length > 0) {
      appState.staffPositions = map;
      try {
        localStorage.setItem(POSITIONS_CACHE_STORAGE_KEY, JSON.stringify(map));
      } catch (_err) {
        // ข้ามหากบันทึกแคชไม่ได้
      }
      return map;
    }
  } catch (_err) {
    // ลองสำรองผ่าน CSV
  }

  try {
    const res = await fetch(csvPosUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const txt = await res.text();
    const matrix = parseCsvMatrix(txt);
    const map = extractPositionsMapFromMatrix(matrix);
    if (map && Object.keys(map).length > 0) {
      appState.staffPositions = map;
      try {
        localStorage.setItem(POSITIONS_CACHE_STORAGE_KEY, JSON.stringify(map));
      } catch (_err) {
        // ข้ามหากบันทึกแคชไม่ได้
      }
      return map;
    }
  } catch (_err) {
    // ใช้ค่าที่มีอยู่
  }

  return appState.staffPositions || {};
}

async function fetchPaReportsFromGoogleSheet(isManualTrigger = false) {
  const btnLabel = document.getElementById('btn-sync-label');
  if (btnLabel) btnLabel.textContent = 'กำลังดึงข้อมูล...';
  setSyncStatus('กำลังดึงข้อมูลจากชีท PA_Reports และรายชื่อตำแหน่ง...');

  const gvizUrl = `https://docs.google.com/spreadsheets/d/${SHEET_SPREADSHEET_ID}/gviz/tq?tqx=out:json&gid=${SHEET_PA_REPORTS_GID}`;
  const csvUrl = `https://docs.google.com/spreadsheets/d/${SHEET_SPREADSHEET_ID}/export?format=csv&gid=${SHEET_PA_REPORTS_GID}`;

  await fetchStaffPositionsFromSheet();

  try {
    const gvizRes = await fetch(gvizUrl, { cache: 'no-store' });
    if (!gvizRes.ok) throw new Error(`HTTP ${gvizRes.status}`);
    const gvizText = await gvizRes.text();
    const records = parseGvizResponseText(gvizText);
    if (!records || records.length === 0) {
      throw new Error('ไม่พบข้อมูลในแท็บ PA_Reports');
    }

    appState.sheetRecords = records;
    try {
      localStorage.setItem(SHEET_CACHE_STORAGE_KEY, JSON.stringify(records));
    } catch (_err) {
      // ข้ามหากบันทึกแคชไม่ได้
    }

    loadItemsForCurrentSelection();
    renderAllPages(true);
    setSyncStatus(
      `ดึงข้อมูลจากชีท PA_Reports สำเร็จ (${records.length} รายการ) • จับคู่รายงาน รูปหลักฐาน และตำแหน่งอัตโนมัติ`
    );
  } catch (_gvizErr) {
    try {
      const csvRes = await fetch(csvUrl, { cache: 'no-store' });
      if (!csvRes.ok) throw new Error(`HTTP ${csvRes.status}`);
      const csvText = await csvRes.text();
      const records = parseCsvText(csvText);
      if (!records || records.length === 0) {
        throw new Error('ไม่พบข้อมูล CSV');
      }

      appState.sheetRecords = records;
      try {
        localStorage.setItem(SHEET_CACHE_STORAGE_KEY, JSON.stringify(records));
      } catch (_err) {
        // ข้ามหากบันทึกแคชไม่ได้
      }

      loadItemsForCurrentSelection();
      renderAllPages(true);
      setSyncStatus(
        `ดึงข้อมูลจากชีท PA_Reports สำเร็จ (${records.length} รายการ) • จับคู่รายงาน รูปหลักฐาน และตำแหน่งอัตโนมัติ`
      );
    } catch (_csvErr) {
      loadItemsForCurrentSelection();
      renderAllPages(true);
      if (appState.sheetRecords.length > 0) {
        setSyncStatus(
          `ใช้ข้อมูลแคชล่าสุดจากชีท PA_Reports (${appState.sheetRecords.length} รายการ) — หากต้องการอัปเดตสดโปรดเปิดผ่านเว็บเซิร์ฟเวอร์และตั้งค่าแชร์ชีทให้ดูได้`
        );
      } else if (isManualTrigger) {
        setSyncStatus(
          'ไม่สามารถดึงข้อมูลจากชีท PA_Reports โดยตรงได้ (ตรวจสอบการตั้งค่า Share ชีทเป็น Anyone with the link / Viewer หรือเปิดผ่านเซิร์ฟเวอร์)'
        );
      } else {
        setSyncStatus(
          'ชีท PA_Reports: ยังไม่ได้รับข้อมูลอัตโนมัติ (ตรวจสอบสิทธิ์การเข้าถึงชีทหรือกดปุ่ม "ดึงข้อมูลจากชีท")'
        );
      }
    }
  } finally {
    if (btnLabel) btnLabel.textContent = 'ดึงข้อมูลจากชีท';
  }
}

function formatThaiMonthYear(yyyyMm) {
  if (!yyyyMm || !/^\d{4}-\d{2}$/.test(yyyyMm)) {
    return 'พฤศจิกายน พ.ศ. 2569';
  }
  const [yearStr, monthStr] = yyyyMm.split('-');
  const monthIndex = Math.min(Math.max(parseInt(monthStr, 10) - 1, 0), 11);
  const buddhistYear = parseInt(yearStr, 10) + 543;
  return `${THAI_MONTHS[monthIndex]} พ.ศ. ${buddhistYear}`;
}

function formatSignatureDateThai(yyyyMm) {
  const now = new Date();
  if (!yyyyMm || !/^\d{4}-\d{2}$/.test(yyyyMm)) {
    return `${now.getDate()} ${THAI_MONTHS[now.getMonth()]} พ.ศ. ${now.getFullYear() + 543}`;
  }
  const [yearStr, monthStr] = yyyyMm.split('-');
  const yearNum = parseInt(yearStr, 10);
  const monthIdx = Math.min(Math.max(parseInt(monthStr, 10) - 1, 0), 11);
  const buddhistYear = yearNum + 543;
  const lastDayOfMonth = new Date(yearNum, monthIdx + 1, 0).getDate();
  return `${lastDayOfMonth} ${THAI_MONTHS[monthIdx]} พ.ศ. ${buddhistYear}`;
}

function buildMahidolEmblemSVG() {
  const logoSrc = "data:image/png;base64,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";
  return `
    <div class="w-full flex justify-center items-center mb-1">
      <img
        src="${logoSrc}"
        alt="ตราสัญลักษณ์มหาวิทยาลัยมหิดล"
        class="mahidol-logo-img"
      />
    </div>
  `;
}

function buildSheet1HeaderHTML(assesseeName, thaiMonthText) {
  const safeAssessee = escapeHtml(assesseeName || 'ธีรพงษ์ การะเกตุ');
  const safeMonth = escapeHtml(thaiMonthText || 'พฤศจิกายน พ.ศ. 2569');
  const roleTitle = (window.PA_PROFILES || {})[assesseeName]?.roleTitle || '';
  const roleLine = roleTitle
    ? `<div class="text-black leading-snug">${escapeHtml(roleTitle)}</div>`
    : '';

  return `
    <header class="text-center mb-2.5 shrink-0">
      ${buildMahidolEmblemSVG()}
      <h1 class="font-heading font-bold text-black leading-snug">
        รายงานความก้าวหน้าการปฏิบัติงาน
      </h1>
      <div class="font-semibold text-black leading-snug">
        ประจำเดือน ${safeMonth}
      </div>
      <div class="text-black leading-snug">
        ชื่อผู้รับการประเมิน: <span class="font-semibold">${safeAssessee}</span>
      </div>
      ${roleLine}
    </header>
  `;
}

function buildSignatureBlockHTML(assesseeName) {
  const cleanName = String(assesseeName || 'ธีรพงษ์ การะเกตุ').trim();
  const safeAssessee = escapeHtml(cleanName);
  const personPosition = getPositionForPerson(cleanName);
  const safePositionLine = personPosition
    ? `<div>ตำแหน่ง ${escapeHtml(personPosition)}</div>`
    : `<div>ตำแหน่ง .......................................................</div>`;
  const dateText = escapeHtml(formatSignatureDateThai(appState.monthValue));
  const hideRightColumn = isManaschaiAssessee(cleanName);

  const leftBlockHtml = `
    <div class="pt-1">
      <div>ลงชื่อ ${safeAssessee} ผู้รับการประเมิน</div>
      <div>( ${safeAssessee} )</div>
      ${safePositionLine}
      <div>วันที่ ${dateText}</div>
    </div>
  `;

  const rightBlockHtml = hideRightColumn
    ? ''
    : `
      <div class="pt-1">
        <div>ลงชื่อ ${escapeHtml(EVALUATOR_NAME)} ผู้ประเมิน</div>
        <div>( ${escapeHtml(EVALUATOR_NAME)} )</div>
        <div>ตำแหน่ง ${escapeHtml(EVALUATOR_POSITION)}</div>
        <div>วันที่ ${dateText}</div>
      </div>
    `;

  const gridColsClass = hideRightColumn
    ? 'grid-cols-1'
    : 'grid-cols-1 sm:grid-cols-2';

  return `
    <div class="signature-box shrink-0">
      <div class="grid ${gridColsClass} gap-6 text-center text-black leading-snug">
        ${leftBlockHtml}
        ${rightBlockHtml}
      </div>
    </div>
  `;
}

function buildLogEntryHTML(rec, indexNumber) {
  const dateLabel = rec.cleanDate ?? formatCleanDate(rec.workDate || rec.timestamp);
  const descText = escapeHtml(rec.cleanDetail ?? cleanDescriptionOnly(rec));
  if (!descText) return '';
  const datePart = dateLabel ? `${escapeHtml(dateLabel)} ` : '';
  return `<div class="sheet-log-entry"><span class="sheet-log-index">${indexNumber}.</span> ${datePart}${descText}</div>`;
}

function buildImagesGridHTML(images) {
  if (!Array.isArray(images) || images.length === 0) return '';
  return `
    <div class="sheet-evidence-grid" contenteditable="false">
      ${images
        .map(
          (img) => `
            <figure class="sheet-evidence-item">
              <img
                src="${escapeHtml(img.url)}"
                alt="ภาพหลักฐานการปฏิบัติงาน"
                class="sheet-evidence-img"
                loading="lazy"
              />
              ${img.captions.size ? `<figcaption class="sheet-evidence-caption">${[...img.captions]
                .map((caption) => `<p>${escapeHtml(caption)}</p>`).join('')}</figcaption>` : ''}
            </figure>
          `
        )
        .join('')}
    </div>
  `;
}

function buildLinksHTML(links) {
  if (!Array.isArray(links) || links.length === 0) return '';
  return `
    <div class="mt-1" contenteditable="false">
      ${links
        .map(
          (url) => `
            <div>
              <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="sheet-log-link">
                ${escapeHtml(url)}
              </a>
            </div>
          `
        )
        .join('')}
    </div>
  `;
}

function buildProgressCellHTML(item) {
  const logs = dedupeLogsForItem(Array.isArray(item.sheetLogs) ? item.sheetLogs : []);
  const hasLogs = logs.length > 0;
  const fallbackText = hasLogs ? '' : escapeHtml(item.progress || '');

  if (!hasLogs) {
    return `
      <div
        class="editable-cell"
        contenteditable="true"
        data-item-id="${escapeHtml(item.id)}"
        data-field="progress"
      >${fallbackText}</div>
    `;
  }

  const { uniqueImages, uniqueLinks, captionedLogs } = extractMediaFromLogs(logs);
  let rowIndex = 0;
  const logEntriesHtml = logs
    .map((rec) => {
      const descText = rec.cleanDetail ?? cleanDescriptionOnly(rec);
      if (!descText || captionedLogs.has(rec)) return '';
      rowIndex += 1;
      return buildLogEntryHTML(rec, rowIndex);
    })
    .join('');

  const imagesGridHtml = buildImagesGridHTML(uniqueImages.slice(0, MAX_IMAGES_PER_PAGE));
  const linksHtml = buildLinksHTML(uniqueLinks);

  return `
    <div
      class="editable-cell"
      contenteditable="true"
      data-item-id="${escapeHtml(item.id)}"
      data-field="progress"
    ><div class="sheet-log-list" contenteditable="false">${logEntriesHtml}${imagesGridHtml}${linksHtml}</div></div>
  `;
}

function buildTableHTML(rowsForPage) {
  const bodyRows = rowsForPage
    .map((item) => {
      const hasCustomProgressHtml = typeof item.progressHtml === 'string' && item.progressHtml.length > 0;
      const progressContent = hasCustomProgressHtml
        ? `
          <div
            class="editable-cell"
            contenteditable="true"
            data-item-id="${escapeHtml(item.id)}"
            data-field="progress"
          >${item.progressHtml}</div>
        `
        : buildProgressCellHTML(item);

      return `
        <tr class="h-full">
          <td class="h-full">
            <div
              class="editable-cell"
              contenteditable="true"
              data-item-id="${escapeHtml(item.id)}"
              data-field="task"
            >${escapeHtml(item.task)}</div>
          </td>
          <td class="h-full">
            ${progressContent}
          </td>
          <td class="h-full">
            <div
              class="editable-cell"
              contenteditable="true"
              data-item-id="${escapeHtml(item.id)}"
              data-field="obstacle"
            >${escapeHtml(item.obstacle)}</div>
          </td>
        </tr>
      `;
    })
    .join('');

  return `
    <div class="sheet-table-wrap">
      <table class="pa-grid-table">
        <colgroup>
          <col style="width: 28%;" />
          <col style="width: 55%;" />
          <col style="width: 17%;" />
        </colgroup>
        <thead>
          <tr>
            <th>ภาระงานตามข้อตกลงการปฏิบัติงาน</th>
            <th>รายงานความก้าวหน้าการปฏิบัติงานตามตัวชี้วัดเป้าหมายความสำเร็จของภาระงาน</th>
            <th>ปัญหา/อุปสรรค</th>
          </tr>
        </thead>
        <tbody>
          ${bodyRows}
        </tbody>
      </table>
    </div>
  `;
}

function groupItemsByTopic(items) {
  return items.map((item) => [item]);
}

function splitItemIntoFittedPages(item, maxHeightPx, measureBox, theadHeight) {
  const logs = dedupeLogsForItem(Array.isArray(item.sheetLogs) ? item.sheetLogs : []);
  const { uniqueImages, uniqueLinks, captionedLogs } = extractMediaFromLogs(logs);

  const chunks = [];
  let currentEntries = [];
  let currentImages = [];
  let currentLinks = [];
  let numberedCount = 0;

  const buildChunkProgressHtml = (entriesArr, imgsArr, linksArr) => {
    const entriesPart = entriesArr.join('');
    const imgsPart = buildImagesGridHTML(imgsArr);
    const linksPart = buildLinksHTML(linksArr);
    if (!entriesPart && !imgsPart && !linksPart) {
      return escapeHtml(item.progress || '');
    }
    return `<div class="sheet-log-list" contenteditable="false">${entriesPart}${imgsPart}${linksPart}</div>`;
  };

  const measureChunkRowHeight = (entriesArr, imgsArr, linksArr) => {
    const candidate = {
      ...item,
      progressHtml: buildChunkProgressHtml(entriesArr, imgsArr, linksArr)
    };
    measureBox.innerHTML = buildTableHTML([candidate]);
    const tr = measureBox.querySelector('tbody tr');
    return tr ? tr.getBoundingClientRect().height + theadHeight : 80;
  };

  const flushChunk = (isFinalChunk) => {
    chunks.push({
      ...item,
      id: chunks.length === 0 ? item.id : `${item.id}-page-${chunks.length + 1}`,
      progressHtml: buildChunkProgressHtml(currentEntries, currentImages, currentLinks),
      includeSignature: isFinalChunk ? Boolean(item.includeSignature) : false
    });
    currentEntries = [];
    currentImages = [];
    currentLinks = [];
  };

  if (logs.length === 0) {
    measureBox.innerHTML = buildTableHTML([item]);
    const tr = measureBox.querySelector('tbody tr');
    const h = tr ? tr.getBoundingClientRect().height + theadHeight : 80;
    if (h <= maxHeightPx) {
      return [item];
    }
    const textParts = String(item.progress || item.task || '').split('\n');
    const half = Math.max(1, Math.ceil(textParts.length / 2));
    return [
      {
        ...item,
        progress: textParts.slice(0, half).join('\n'),
        includeSignature: false
      },
      {
        ...item,
        id: `${item.id}-cont`,
        progress: textParts.slice(half).join('\n')
      }
    ];
  }

  for (let i = 0; i < logs.length; i++) {
    const rec = logs[i];
    const descText = rec.cleanDetail ?? cleanDescriptionOnly(rec);
    if (!descText || captionedLogs.has(rec)) continue;

    numberedCount += 1;
    const entryHtml = buildLogEntryHTML(rec, numberedCount);
    const nextEntries = [...currentEntries, entryHtml];
    const nextH = measureChunkRowHeight(nextEntries, currentImages, currentLinks);

    if (nextH > maxHeightPx && currentEntries.length > 0) {
      flushChunk(false);
      currentEntries = [entryHtml];
    } else {
      currentEntries = nextEntries;
    }
  }

  for (let j = 0; j < uniqueImages.length; j += 2) {
    const pairImgs = uniqueImages.slice(j, j + 2);
    const exceedsSixLimit = currentImages.length + pairImgs.length > MAX_IMAGES_PER_PAGE;
    const nextImgs = [...currentImages, ...pairImgs];
    const nextH = measureChunkRowHeight(currentEntries, nextImgs, currentLinks);

    if (
      (exceedsSixLimit || nextH > maxHeightPx) &&
      (currentEntries.length > 0 || currentImages.length > 0)
    ) {
      flushChunk(false);
      currentImages = [...pairImgs];
    } else {
      currentImages = nextImgs;
    }
  }

  if (uniqueLinks.length > 0) {
    const nextLinks = [...currentLinks, ...uniqueLinks];
    const nextH = measureChunkRowHeight(currentEntries, currentImages, nextLinks);
    if (nextH > maxHeightPx && (currentEntries.length > 0 || currentImages.length > 0)) {
      flushChunk(false);
      currentLinks = nextLinks;
    } else {
      currentLinks = nextLinks;
    }
  }

  flushChunk(true);
  return chunks.length > 0 ? chunks : [item];
}

function computePagedRows(items, assesseeName, thaiMonthText) {
  const measureBox = document.getElementById('pagination-measure-box');
  const topicGroups = groupItemsByTopic(items);

  if (!measureBox) return topicGroups;

  const mmToPx = 3.7795275591;
  const sheetInnerHeight = (210 - 20) * mmToPx;

  measureBox.innerHTML = buildSheet1HeaderHTML(assesseeName, thaiMonthText);
  const header1Height = measureBox.firstElementChild
    ? measureBox.firstElementChild.getBoundingClientRect().height + 10
    : 135;

  measureBox.innerHTML = `
    <table class="pa-grid-table">
      <colgroup>
        <col style="width: 28%;" />
        <col style="width: 55%;" />
        <col style="width: 17%;" />
      </colgroup>
      <thead>
        <tr>
          <th>ภาระงานตามข้อตกลงการปฏิบัติงาน</th>
          <th>รายงานความก้าวหน้าการปฏิบัติงานตามตัวชี้วัดเป้าหมายความสำเร็จของภาระงาน</th>
          <th>ปัญหา/อุปสรรค</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>
  `;
  const theadHeight = measureBox.querySelector('thead')
    ? measureBox.querySelector('thead').getBoundingClientRect().height + 6
    : 38;

  const pages = [];

  topicGroups.forEach((group, groupIndex) => {
    const item = group[0];
    if (!item) return;

    const hasSignature = Boolean(item.includeSignature);
    const signatureAllowance = hasSignature ? 115 : 14;
    const availableHeight =
      groupIndex === 0
        ? Math.max(180, sheetInnerHeight - header1Height - theadHeight - (hasSignature ? 105 : 8))
        : Math.max(200, sheetInnerHeight - theadHeight - signatureAllowance);

    const splitChunks = splitItemIntoFittedPages(item, availableHeight, measureBox, theadHeight);
    splitChunks.forEach((chunk) => {
      pages.push([chunk]);
    });
  });

  measureBox.innerHTML = '';
  return pages.length > 0 ? pages : topicGroups;
}

function renderAllPages(preserveSelection = false) {
  const mount = document.getElementById('pages-mount');
  if (!mount) return;

  let activeMeta = null;
  if (preserveSelection && document.activeElement) {
    const activeEl = document.activeElement;
    if (activeEl.classList && activeEl.classList.contains('editable-cell')) {
      activeMeta = {
        itemId: activeEl.dataset.itemId,
        field: activeEl.dataset.field
      };
    }
  }

  document.title = `รายงานความก้าวหน้าการปฏิบัติงาน — ${appState.assessee || 'บุคลากร'}`;

  const thaiMonthText = formatThaiMonthYear(appState.monthValue);
  let pagedRows = [];
  try {
    pagedRows = computePagedRows(appState.items, appState.assessee, thaiMonthText);
  } catch (_err) {
    pagedRows = groupItemsByTopic(appState.items);
  }

  if (!Array.isArray(pagedRows) || pagedRows.length === 0) {
    pagedRows = groupItemsByTopic(buildItemsForPerson(appState.assessee));
  }

  mount.innerHTML = pagedRows
    .map((rowsForPage, pageIdx) => {
      const pageNumber = pageIdx + 1;
      const headerBlock =
        pageIdx === 0 ? buildSheet1HeaderHTML(appState.assessee, thaiMonthText) : '';
      const tableBlock = buildTableHTML(rowsForPage);
      const showSignature = rowsForPage.some((it) => it.includeSignature);
      const signatureBlock = showSignature ? buildSignatureBlockHTML(appState.assessee) : '';

      return `
        <div class="sheet-container">
          <article class="a4-sheet" aria-label="แผ่นรายงานหน้า ${pageNumber}">
            ${headerBlock}
            ${tableBlock}
            ${signatureBlock}
          </article>
          <div class="sheet-page-number">${pageNumber}</div>
        </div>
      `;
    })
    .join('');

  if (activeMeta) {
    const target = mount.querySelector(
      `.editable-cell[data-item-id="${CSS.escape(activeMeta.itemId)}"][data-field="${CSS.escape(activeMeta.field)}"]`
    );
    if (target) {
      target.focus();
    }
  }
}

function getFilteredStaff(queryText) {
  const directory = getStaffDirectory();
  const q = String(queryText ?? '').trim().toLowerCase();
  if (!q) {
    return directory.map((name, index) => ({ name, number: index + 1 }));
  }
  return directory
    .map((name, index) => ({ name, number: index + 1 }))
    .filter(
      (entry) =>
        entry.name.toLowerCase().includes(q) ||
        `${entry.number}. ${entry.name}`.toLowerCase().includes(q)
    );
}

function openStaffPopup(queryText = '') {
  const popup = document.getElementById('staff-dropdown-popup');
  const input = document.getElementById('input-assessee');
  if (!popup || !input) return;

  const matches = getFilteredStaff(queryText);
  popupActiveIndex = matches.length > 0 ? 0 : -1;

  if (matches.length === 0) {
    popup.innerHTML = `<div class="staff-popup-empty">ไม่พบรายชื่อที่ตรงกับคำค้นหา</div>`;
  } else {
    popup.innerHTML = matches
      .map((entry, idx) => {
        const isSelected = entry.name === appState.assessee;
        const isActive = idx === popupActiveIndex;
        const classes = [
          'staff-popup-item',
          isSelected ? 'is-selected' : '',
          isActive && !isSelected ? 'is-active' : ''
        ]
          .filter(Boolean)
          .join(' ');
        return `
          <button
            type="button"
            class="${classes}"
            data-staff-name="${escapeHtml(entry.name)}"
            role="option"
            aria-selected="${isSelected ? 'true' : 'false'}"
          >
            <span>${entry.number}. ${escapeHtml(entry.name)}</span>
          </button>
        `;
      })
      .join('');
  }

  popup.classList.remove('hidden');
  input.setAttribute('aria-expanded', 'true');
}

function closeStaffPopup() {
  const popup = document.getElementById('staff-dropdown-popup');
  const input = document.getElementById('input-assessee');
  if (popup) popup.classList.add('hidden');
  if (input) input.setAttribute('aria-expanded', 'false');
  popupActiveIndex = -1;
}

function selectStaffName(staffName, closeAfter = true) {
  const trimmed = String(staffName ?? '').trim();
  if (!trimmed) return;

  appState.assessee = trimmed;
  const input = document.getElementById('input-assessee');
  if (input) {
    input.value = trimmed;
  }

  loadItemsForCurrentSelection();
  persistState();
  renderAllPages(false);

  if (closeAfter) {
    closeStaffPopup();
  }
}

function initApp() {
  restoreLastSelection();

  const assesseeInput = document.getElementById('input-assessee');
  const toggleBtn = document.getElementById('btn-toggle-staff-popup');
  const popup = document.getElementById('staff-dropdown-popup');
  const monthInput = document.getElementById('input-month');
  const syncBtn = document.getElementById('btn-sync-sheet');

  if (assesseeInput) {
    assesseeInput.value = appState.assessee;

    assesseeInput.addEventListener('focus', () => {
      openStaffPopup('');
    });

    assesseeInput.addEventListener('input', (e) => {
      const val = e.target.value;
      const directory = getStaffDirectory();
      const exactMatch = directory.find((name) => name === val.trim());
      if (exactMatch) {
        selectStaffName(exactMatch, false);
        openStaffPopup(val);
      } else {
        openStaffPopup(val);
      }
    });

    assesseeInput.addEventListener('keydown', (e) => {
      if (!popup || popup.classList.contains('hidden')) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          openStaffPopup(assesseeInput.value);
        }
        return;
      }

      const optionButtons = Array.from(popup.querySelectorAll('.staff-popup-item'));
      if (optionButtons.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        popupActiveIndex = (popupActiveIndex + 1) % optionButtons.length;
        optionButtons.forEach((btn, idx) => btn.classList.toggle('is-active', idx === popupActiveIndex));
        optionButtons[popupActiveIndex].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        popupActiveIndex = (popupActiveIndex - 1 + optionButtons.length) % optionButtons.length;
        optionButtons.forEach((btn, idx) => btn.classList.toggle('is-active', idx === popupActiveIndex));
        optionButtons[popupActiveIndex].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = optionButtons[popupActiveIndex] || optionButtons[0];
        if (chosen) {
          selectStaffName(chosen.dataset.staffName, true);
        }
      } else if (e.key === 'Escape') {
        closeStaffPopup();
      }
    });
  }

  if (toggleBtn && assesseeInput && popup) {
    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (popup.classList.contains('hidden')) {
        assesseeInput.focus();
        openStaffPopup('');
      } else {
        closeStaffPopup();
      }
    });
  }

  if (popup) {
    popup.addEventListener('click', (e) => {
      const btn = e.target.closest('.staff-popup-item');
      if (!btn) return;
      selectStaffName(btn.dataset.staffName, true);
    });
  }

  document.addEventListener('click', (e) => {
    const insideControl = e.composedPath().some(node => node.classList?.contains('control-panel'));
    if (!insideControl) {
      closeStaffPopup();
    }
  });

  if (monthInput) {
    monthInput.value = appState.monthValue;
    monthInput.addEventListener('change', (e) => {
      appState.monthValue = e.target.value || '2026-11';
      loadItemsForCurrentSelection();
      persistState();
      renderAllPages(true);
    });
  }

  if (syncBtn) {
    syncBtn.addEventListener('click', () => {
      fetchPaReportsFromGoogleSheet(true);
    });
  }

  const mount = document.getElementById('pages-mount');
  if (mount && !mount.dataset.bound) {
    mount.dataset.bound = 'true';
    mount.addEventListener('input', (e) => {
      const cell = e.target.closest('.editable-cell');
      if (!cell) return;
      const itemId = cell.dataset.itemId;
      const field = cell.dataset.field;
      const found = appState.items.find((it) => it.id === itemId);
      if (found && field) {
        const logList = cell.querySelector('.sheet-log-list');
        if (field === 'progress' && logList) {
          const clone = cell.cloneNode(true);
          const cloneLogs = clone.querySelector('.sheet-log-list');
          if (cloneLogs) cloneLogs.remove();
          found[field] = clone.textContent;
        } else {
          found[field] = cell.textContent;
        }
        persistState();
      }
    });

    mount.addEventListener(
      'blur',
      (e) => {
        if (e.target.classList && e.target.classList.contains('editable-cell')) {
          renderAllPages(false);
        }
      },
      true
    );
  }

  renderAllPages(false);
  fetchPaReportsFromGoogleSheet(false);
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initApp, { once: true });
} else {
  initApp();
}

let resizeTimeout = null;
window.addEventListener('resize', () => {
  if (resizeTimeout) clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    if (root.location.hash === '#pa-online') renderAllPages(true);
  }, 120);
});
  })(scope, shadowDocument, safeFetch);
})(window);
