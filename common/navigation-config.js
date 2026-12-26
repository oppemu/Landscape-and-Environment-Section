/* รายการ route และหมวดใช้จัดเมนูเท่านั้น ไม่ใช่กฎการอนุญาตเข้าถึงข้อมูล
 * การซ่อนลิงก์ไม่ป้องกันคำขอโดยตรง จึงต้องตรวจสิทธิ์ฝั่งเซิร์ฟเวอร์เสมอ */
// ตั้งเมนูที่แสดงในแอป ไม่ใช่สิทธิ์ฝั่งเซิร์ฟเวอร์ การซ่อนเมนูไม่ทดแทนการตรวจบัญชี
/* Public navigation: add a module here, not in individual controllers. */
(function (root) {
  'use strict';
  const modules = [
    ['line-photo', 'เพิ่มรูปจาก LINE', 'line-photo/index.html?v=1', 'report'],
    ['today-activity', 'กิจกรรมวันนี้', 'today-activity/index.html?embed=1&v=line1', 'report'],
    ['general', 'ขยะทั่วไป · เทศบาล', 'https://oppemu.github.io/oppe-waste-general/modules/general/index.html?v=20261211-point-controls', 'report'],
    ['food', 'เก็บเศษอาหาร', 'https://oppemu.github.io/oppe-waste-food/modules/food/index.html?v=20261130-food-coworkers', 'bowl'],
    ['waste-point-cleaning', 'ทำความสะอาดจุดพักขยะ', 'https://oppemu.github.io/oppe-waste-waste-point-cleaning/modules/waste-point-cleaning/index.html?v=20261206-staff', 'check'],
    ['waste-point-inspection', 'ตรวจจุดพักขยะ', 'https://oppemu.github.io/oppe-waste-waste-point-cleaning/modules/waste-point-inspection/index.html', 'check'],
    ['fresh', 'รับพืชสด', 'https://oppemu.github.io/oppe-waste-fresh/modules/fresh/index.html', 'leaf'],
    ['humusquality', 'ผลิตฮิวมัส', 'https://oppemu.github.io/oppe-waste-humusquality/modules/humusquality/index.html', 'check'],
    ['sale', 'จำหน่ายผลผลิต', 'https://oppemu.github.io/oppe-waste-sale/modules/sale/index.html', 'bag'],
    ['inventory', 'คลังและยืมคืน', 'https://oppemu.github.io/oppe-waste-inventory/modules/inventory/index.html?v=cc87fe9', 'inventory'],
    ['landscape-daily', 'รายงานประจำวันภูมิทัศน์', 'https://oppemu.github.io/oppe-waste-landscape-daily/modules/landscape-daily/index.html?v=20261206-pa-participants', 'report'],
    ['tree', 'แดชบอร์ด', 'tree/index.html', 'map'],
  ];
  root.HubConfig = Object.freeze({
    api: root.HubConfig.api,
    paApiExecutable: root.HubConfig.paApiExecutable,
    paOAuthClientId: root.HubConfig.paOAuthClientId,
    paReportEnabled: root.HubConfig.paReportEnabled===true,
    paPublicSummaryEnabled: root.HubConfig.paPublicSummaryEnabled===true,
    paVerifiedEvidenceEnabled: root.HubConfig.paVerifiedEvidenceEnabled===true,
    bankImportUrl: root.HubConfig.bankImportUrl, // คงลิงก์หน้านำเข้า Excel จาก config เดิม
    modules: Object.freeze(modules.map(Object.freeze)),
    dashboardRoute: 'tree',
    bankImport: Object.freeze({
      route: 'bank-import',
      title: 'นำเข้า Excel ธนาคารขยะ',
    }),
  });
})(window);
