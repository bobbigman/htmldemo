/* ============================================================
 * 金蝶云星空旗舰版 · 二次开发演示 —— 模拟数据与规则层
 * 固定样例数据，只存浏览器 localStorage，不连任何真实系统。
 * 规则编号（A1..D7）对应《开发评估方案》里的"默认规则"。
 * ============================================================ */
(function (g) {
  'use strict';
  var KEY = 'ljDemoState_v1';
  var EPS = 1e-9;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function now() {
    var d = new Date();
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds());
  }
  function ymd() { return now().slice(0, 10).replace(/-/g, ''); }
  function r4(x) { return Math.round(x * 10000) / 10000; }
  var seq = 0;
  function uid(p) { seq++; return p + Date.now().toString(36) + seq; }

  /* ---------------- 种子数据 ---------------- */
  function seed() {
    return {
      /* 第1项：已审核的销售订单（含两层 BOM：产成品 → 半成品 → 原料） */
      order: {
        billNo: 'XSDD261127001', status: '已审核', type: '标准销售订单', customer: '示例客户 · 华南分销',
        salesman: '李业务', date: '2026-11-27', remark: '5g 六边形软糖，客户要求月底前交货',
        matCode: 'CCPRT01042', matName: '凯旋软糖西瓜味 50粒/瓶', unit: '瓶', qty: 200,
        bom: [
          { id: 'B1', lvl: 1, code: 'BCPRT00595', name: '软糖西瓜味（半成品）', unit: 'kg', per: 0.25, type: '自制' },
          { id: 'B2', lvl: 1, code: 'PK001', name: '塑料瓶 50ml', unit: '个', per: 1, type: '采购' },
          { id: 'B3', lvl: 1, code: 'PK002', name: '瓶盖', unit: '个', per: 1, type: '采购' },
          { id: 'B4', lvl: 1, code: 'PK003', name: '瓶标签（委外印刷）', unit: '张', per: 1, type: '委外' },
          { id: 'B5', lvl: 1, code: 'PK004', name: '干燥剂', unit: '包', per: 1, type: '采购' },
          { id: 'C1', lvl: 2, parent: 'B1', code: 'RM001', name: '白砂糖', unit: 'kg', per: 0.5, type: '采购' },
          { id: 'C2', lvl: 2, parent: 'B1', code: 'RM002', name: '葡萄糖浆', unit: 'kg', per: 0.3, type: '采购' },
          { id: 'C3', lvl: 2, parent: 'B1', code: 'RM003', name: '果胶', unit: 'kg', per: 0.02, type: '采购' },
          { id: 'C4', lvl: 2, parent: 'B1', code: 'RM004', name: '西瓜香精', unit: 'kg', per: 0.01, type: '采购' }
        ]
      },
      /* 下游单据（done：用料清单=已领数，采购订单=已收数，工单=已入库数） */
      docs: [
        { id: 'D01', type: '计划订单', no: 'PL-261127-001', code: 'PK004', name: '干燥剂', unit: '包', qty: 200, done: 0, status: '计划（未下达）' },
        { id: 'D02', type: '采购申请单', no: 'PR-261127-001', code: 'RM004', name: '西瓜香精', unit: 'kg', qty: 0.5, done: 0, status: '已审核（未转订单）' },
        { id: 'D03', type: '采购订单', no: 'PO-261127-001', code: 'RM001', name: '白砂糖', unit: 'kg', qty: 25, done: 25, status: '已审核 · 已收完' },
        { id: 'D04', type: '采购订单', no: 'PO-261127-002', code: 'RM002', name: '葡萄糖浆', unit: 'kg', qty: 15, done: 10, status: '已审核 · 部分收货' },
        { id: 'D05', type: '采购订单', no: 'PO-261127-003', code: 'RM003', name: '果胶', unit: 'kg', qty: 1, done: 0, status: '已审核 · 未收货' },
        { id: 'D06', type: '采购订单', no: 'PO-261127-004', code: 'PK001', name: '塑料瓶 50ml', unit: '个', qty: 200, done: 0, status: '已审核 · 未收货' },
        { id: 'D07', type: '采购订单', no: 'PO-261127-005', code: 'PK002', name: '瓶盖', unit: '个', qty: 200, done: 0, status: '已审核 · 未收货' },
        { id: 'D08', type: '生产工单', no: 'MO-261127-001', code: 'CCPRT01042', name: '凯旋软糖西瓜味 50粒/瓶', unit: '瓶', qty: 200, done: 0, status: '已下达' },
        { id: 'D09', type: '生产工单', no: 'MO-261127-002', code: 'BCPRT00595', name: '软糖西瓜味（半成品）', unit: 'kg', qty: 50, done: 20, status: '执行中' },
        { id: 'D10', type: '委外工单', no: 'WW-261127-001', code: 'PK003', name: '瓶标签（委外印刷）', unit: '张', qty: 200, done: 0, status: '已下达' },
        { id: 'D11', type: '用料清单', no: 'MO-261127-001', code: 'BCPRT00595', name: '软糖西瓜味（半成品）', unit: 'kg', qty: 50, done: 20, status: '领料中' },
        { id: 'D12', type: '用料清单', no: 'MO-261127-001', code: 'PK001', name: '塑料瓶 50ml', unit: '个', qty: 200, done: 0, status: '未领料' },
        { id: 'D13', type: '用料清单', no: 'MO-261127-001', code: 'PK002', name: '瓶盖', unit: '个', qty: 200, done: 0, status: '未领料' },
        { id: 'D14', type: '用料清单', no: 'MO-261127-001', code: 'PK003', name: '瓶标签（委外印刷）', unit: '张', qty: 200, done: 0, status: '未领料' },
        { id: 'D15', type: '用料清单', no: 'MO-261127-001', code: 'PK004', name: '干燥剂', unit: '包', qty: 200, done: 0, status: '未领料' },
        { id: 'D16', type: '用料清单', no: 'MO-261127-002', code: 'RM001', name: '白砂糖', unit: 'kg', qty: 25, done: 25, status: '已领齐' },
        { id: 'D17', type: '用料清单', no: 'MO-261127-002', code: 'RM002', name: '葡萄糖浆', unit: 'kg', qty: 15, done: 10, status: '领料中' },
        { id: 'D18', type: '用料清单', no: 'MO-261127-002', code: 'RM003', name: '果胶', unit: 'kg', qty: 1, done: 0, status: '未领料' },
        { id: 'D19', type: '用料清单', no: 'MO-261127-002', code: 'RM004', name: '西瓜香精', unit: 'kg', qty: 0.5, done: 0, status: '未领料' }
      ],
      /* 订单相关条码（A9） */
      orderBarcodes: [
        { no: 'BC-RM001-0003', code: 'RM001', name: '白砂糖', qty: 25, used: true, status: '有效' },
        { no: 'BC-PK001-0001', code: 'PK001', name: '塑料瓶 50ml', qty: 200, used: false, status: '有效' },
        { no: 'BC-PK002-0001', code: 'PK002', name: '瓶盖', qty: 200, used: false, status: '有效' }
      ],
      logs: [],     // 变更记录
      todos: [],    // 待人工处理清单

      /* 第2项：MRP 运算前清理用的工单 */
      mos: [
        { no: 'MO-261120-011', type: '生产', code: 'CCPRT00812', name: '酸奶味软糖 30粒/袋', qty: 3000, soNo: '', soState: '无来源订单', state: '未开工', picked: 0, reported: 0, stocked: 0, rCode: 'RM001', rName: '白砂糖', reserve: 150, closed: false },
        { no: 'MO-261121-014', type: '生产', code: 'CCPRT00903', name: '橙子味软糖 40g/袋', qty: 2000, soNo: 'XSDD261112009', soState: '订单已关闭', state: '未开工', picked: 0, reported: 0, stocked: 0, rCode: 'RM002', rName: '葡萄糖浆', reserve: 90, closed: false },
        { no: 'WW-261121-016', type: '委外', code: 'PK003', name: '瓶标签（委外印刷）', qty: 2000, soNo: '', soState: '无来源订单', state: '未开工', picked: 0, reported: 0, stocked: 0, rCode: 'PK002', rName: '瓶盖', reserve: 2000, closed: false },
        { no: 'MO-261122-021', type: '生产', code: 'CCPRT00812', name: '酸奶味软糖 30粒/袋', qty: 1500, soNo: '', soState: '无来源订单', state: '已开工', picked: 400, reported: 0, stocked: 0, rCode: 'RM001', rName: '白砂糖', reserve: 100, closed: false },
        { no: 'MO-261122-025', type: '生产', code: 'CCPRT00812', name: '酸奶味软糖 30粒/袋', qty: 3000, soNo: 'XSDD261120003', soState: '订单有效', state: '已开工', picked: 600, reported: 1800, stocked: 1700, rCode: 'RM001', rName: '白砂糖', reserve: 200, closed: false },
        { no: 'MO-261123-030', type: '生产', code: 'CCPRT00903', name: '橙子味软糖 40g/袋', qty: 2500, soNo: 'XSDD261119001', soState: '订单已作废', state: '已开工', picked: 300, reported: 200, stocked: 180, rCode: 'RM002', rName: '葡萄糖浆', reserve: 60, closed: false },
        { no: 'WW-261124-033', type: '委外', code: 'PK003', name: '瓶标签（委外印刷）', qty: 800, soNo: 'XSDD261125002', soState: '订单有效', state: '已下达', picked: 0, reported: 0, stocked: 0, rCode: 'PK002', rName: '瓶盖', reserve: 800, closed: false },
        { no: 'MO-261125-036', type: '生产', code: 'CCPRT01042', name: '凯旋软糖西瓜味 50粒/瓶', qty: 400, soNo: '', soState: '无来源订单', state: '未开工', picked: 0, reported: 0, stocked: 0, rCode: 'RM003', rName: '果胶', reserve: 6, closed: false }
      ],
      mrpDone: false,

      /* 物料主数据：安全库存、销售订单需求（呆滞 = 库存 − 需求 − 安全库存） */
      mats: [
        { code: 'RM001', name: '白砂糖', unit: 'kg', home: '原料仓', price: 6.2, safety: 300, demand: 1800, age: 45, buyer: '陈采购', pmc: '王PMC', sales: '刘业务' },
        { code: 'RM002', name: '葡萄糖浆', unit: 'kg', home: '原料仓', price: 5.8, safety: 100, demand: 450, age: 60, buyer: '陈采购', pmc: '王PMC', sales: '刘业务' },
        { code: 'RM003', name: '果胶', unit: 'kg', home: '原料仓', price: 78, safety: 50, demand: 40, age: 120, buyer: '陈采购', pmc: '赵PMC', sales: '周业务' },
        { code: 'RM004', name: '西瓜香精', unit: 'kg', home: '原料仓', price: 260, safety: 5, demand: 12, age: 200, buyer: '孙采购', pmc: '赵PMC', sales: '周业务' },
        { code: 'RM005', name: '柠檬酸', unit: 'kg', home: '原料仓', price: 9.5, safety: 60, demand: 90, age: 240, buyer: '孙采购', pmc: '赵PMC', sales: '周业务' },
        { code: 'PK001', name: '塑料瓶 50ml', unit: '个', home: '包材仓', price: 0.42, safety: 2000, demand: 9000, age: 90, buyer: '孙采购', pmc: '王PMC', sales: '刘业务' },
        { code: 'PK002', name: '瓶盖', unit: '个', home: '包材仓', price: 0.18, safety: 2000, demand: 9500, age: 150, buyer: '孙采购', pmc: '王PMC', sales: '刘业务' },
        { code: 'PK003', name: '瓶标签（委外印刷）', unit: '张', home: '包材仓', price: 0.08, safety: 1500, demand: 8000, age: 30, buyer: '孙采购', pmc: '赵PMC', sales: '周业务' },
        { code: 'PK004', name: '干燥剂', unit: '包', home: '包材仓', price: 0.12, safety: 500, demand: 8800, age: 25, buyer: '孙采购', pmc: '王PMC', sales: '刘业务' },
        { code: 'BCPRT00595', name: '软糖西瓜味（半成品）', unit: 'kg', home: '半成品仓', price: 28, safety: 0, demand: 50, age: 75, buyer: '—', pmc: '王PMC', sales: '刘业务' },
        { code: 'CCPRT01042', name: '凯旋软糖西瓜味 50粒/瓶', unit: '瓶', home: '成品仓', price: 11.5, safety: 100, demand: 200, age: 20, buyer: '—', pmc: '王PMC', sales: '刘业务' },
        { code: 'CCPRT00812', name: '酸奶味软糖 30粒/袋', unit: '袋', home: '成品仓', price: 6.8, safety: 100, demand: 500, age: 35, buyer: '—', pmc: '赵PMC', sales: '周业务' },
        { code: 'BCPRT00731', name: '酸奶味软糖（半成品）', unit: 'kg', home: '半成品仓', price: 24, safety: 0, demand: 30, age: 40, buyer: '—', pmc: '赵PMC', sales: '周业务' },
        { code: 'CCPRT00903', name: '橙子味软糖 40g/袋', unit: '袋', home: '成品仓', price: 7.2, safety: 100, demand: 5000, age: 15, buyer: '—', pmc: '王PMC', sales: '刘业务' },
        { code: 'BCPRT00905', name: '橙子味软糖（半成品）', unit: 'kg', home: '半成品仓', price: 22, safety: 0, demand: 150, age: 20, buyer: '—', pmc: '王PMC', sales: '刘业务' }
      ],
      inv: [
        { code: 'RM001', wh: '原料仓', qty: 2400 }, { code: 'RM002', wh: '原料仓', qty: 800 }, { code: 'RM003', wh: '原料仓', qty: 180 },
        { code: 'RM004', wh: '原料仓', qty: 35 }, { code: 'RM005', wh: '原料仓', qty: 600 },
        { code: 'PK001', wh: '包材仓', qty: 15000 }, { code: 'PK002', wh: '包材仓', qty: 18000 }, { code: 'PK003', wh: '包材仓', qty: 12000 }, { code: 'PK004', wh: '包材仓', qty: 9000 },
        { code: 'BCPRT00595', wh: '半成品仓', qty: 320 }, { code: 'CCPRT01042', wh: '成品仓', qty: 600 },
        { code: 'CCPRT00812', wh: '成品仓', qty: 800 }, { code: 'BCPRT00731', wh: '半成品仓', qty: 40 },
        { code: 'CCPRT00903', wh: '成品仓', qty: 1200 }, { code: 'BCPRT00905', wh: '半成品仓', qty: 90 },
        { code: 'RM001', wh: '车间仓', qty: 120 }, { code: 'PK002', wh: '车间仓', qty: 300 }
      ],
      safetyImported: false,

      /* 订单进度看板（第2项）：半成品、产成品分行 */
      board: [
        { soNo: 'XSDD261127001', cust: '示例客户 · 华南分销', rows: [
          { kind: '产成品', code: 'CCPRT01042', name: '凯旋软糖西瓜味 50粒/瓶', moNo: 'MO-261127-001', unit: '瓶', qty: 200, task: '开工', plan: '下达', biz: '正常', reported: 0, good: 0, bad: 0, scrap: 0 },
          { kind: '半成品', code: 'BCPRT00595', name: '软糖西瓜味（半成品）', moNo: 'MO-261127-002', unit: 'kg', qty: 50, task: '开工', plan: '下达', biz: '正常', reported: 22, good: 20, bad: 0, scrap: 2 }
        ] },
        { soNo: 'XSDD261120003', cust: '示例客户 · 华中商超', rows: [
          { kind: '产成品', code: 'CCPRT00812', name: '酸奶味软糖 30粒/袋', moNo: 'MO-261122-025', unit: '袋', qty: 3000, task: '开工', plan: '下达', biz: '正常', reported: 1800, good: 1700, bad: 60, scrap: 40 },
          { kind: '半成品', code: 'BCPRT00731', name: '酸奶味软糖（半成品）', moNo: 'MO-261122-024', unit: 'kg', qty: 90, task: '完工', plan: '下达', biz: '正常', reported: 90, good: 86, bad: 2, scrap: 2 }
        ] },
        { soNo: 'XSDD261125002', cust: '示例客户 · 西南连锁', rows: [
          { kind: '产成品', code: 'CCPRT00903', name: '橙子味软糖 40g/袋', moNo: 'MO-261126-041', unit: '袋', qty: 5000, task: '未开工', plan: '计划确认', biz: '正常', reported: 0, good: 0, bad: 0, scrap: 0 },
          { kind: '半成品', code: 'BCPRT00905', name: '橙子味软糖（半成品）', moNo: 'MO-261126-040', unit: 'kg', qty: 200, task: '开工', plan: '下达', biz: '正常', reported: 60, good: 55, bad: 3, scrap: 2 }
        ] }
      ],

      /* 第3项：动态盘点 */
      plan: null,

      /* 第4项：条码主档与单据流水 */
      barcodes: [
        { no: 'BC-RM001-0005', code: 'RM001', wh: '原料仓', avail: 500 },
        { no: 'BC-PK002-0007', code: 'PK002', wh: '包材仓', avail: 2000 },
        { no: 'BC-RM003-0002', code: 'RM003', wh: '原料仓', avail: 20 },
        { no: 'BC-RM001-0009', code: 'RM001', wh: '车间仓', avail: 120 },
        { no: 'BC-PK002-0010', code: 'PK002', wh: '车间仓', avail: 300 }
      ],
      moves: [],

      /* 方案确认单 */
      confirm: {}
    };
  }

  /* ---------------- 读写 ---------------- */
  var cache = null;
  function state() {
    if (cache) return cache;
    try {
      var raw = localStorage.getItem(KEY);
      cache = raw ? JSON.parse(raw) : null;
    } catch (e) { cache = null; }
    if (!cache) { cache = seed(); save(); }
    return cache;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) {} }
  function reset() { cache = seed(); save(); }
  function reload() { cache = null; return state(); }

  function mat(code) { return state().mats.filter(function (m) { return m.code === code; })[0] || null; }
  function invQty(code, wh) {
    var q = 0;
    state().inv.forEach(function (r) { if (r.code === code && (!wh || r.wh === wh)) q += r.qty; });
    return q;
  }
  function invAdd(code, wh, delta) {
    var rows = state().inv, hit = null;
    rows.forEach(function (r) { if (r.code === code && r.wh === wh) hit = r; });
    if (!hit) { hit = { code: code, wh: wh, qty: 0 }; rows.push(hit); }
    hit.qty = r4(hit.qty + delta);
  }
  /* 库存供应呆滞 = 库存数量 − 销售订单需求 − 安全库存（B9），不为负 */
  function dullOf(code) {
    var m = mat(code); if (!m) return 0;
    return Math.max(0, r4(invQty(code) - m.demand - m.safety));
  }

  /* ================= 第1项：订单协同变更规则引擎 ================= */
  function needMap(order) {
    var m = {}, byId = {};
    m[order.matCode] = order.qty;
    order.bom.forEach(function (b) { byId[b.id] = b; });
    order.bom.forEach(function (b) {
      var base = order.qty * b.per;
      if (b.lvl === 2) { var p = byId[b.parent]; base = p ? order.qty * p.per * b.per : 0; }
      m[b.code] = r4((m[b.code] || 0) + base);
    });
    return m;
  }
  var TYPE_ORDER = ['计划订单', '采购申请单', '采购订单', '生产工单', '委外工单', '用料清单', '条码'];

  function diffOrder(oldO, newO) {
    var out = [], i;
    if (oldO.qty !== newO.qty) out.push({ what: '订单数量', before: oldO.qty + ' ' + oldO.unit, after: newO.qty + ' ' + newO.unit });
    var oldIds = {}, newIds = {};
    oldO.bom.forEach(function (b) { oldIds[b.id] = b; });
    newO.bom.forEach(function (b) { newIds[b.id] = b; });
    newO.bom.forEach(function (b) {
      if (!oldIds[b.id]) out.push({ what: 'BOM 子项新增', before: '—', after: b.code + ' ' + b.name + '，每 ' + (b.lvl === 2 ? '1kg 半成品' : '1' + newO.unit) + ' 用 ' + b.per + b.unit });
    });
    oldO.bom.forEach(function (b) {
      if (!newIds[b.id]) out.push({ what: 'BOM 子项删除', before: b.code + ' ' + b.name, after: '—' });
    });
    return out;
  }

  /* 试算：返回将要对下游做什么，不落库 */
  function simulate(newOrder, opts) {
    var st = state(), nm = needMap(newOrder), om = needMap(st.order);
    var actions = [], todos = [], mrpAdd = [], bars = [];
    var changedCodes = {};
    var allCodes = {};
    Object.keys(nm).forEach(function (c) { allCodes[c] = 1; });
    Object.keys(om).forEach(function (c) { allCodes[c] = 1; });
    Object.keys(allCodes).forEach(function (c) { if (Math.abs((nm[c] || 0) - (om[c] || 0)) > EPS) changedCodes[c] = 1; });

    st.docs.forEach(function (d) {
      if (d.status === '已关闭' || d.status === '已作废') return;
      var need = nm[d.code] === undefined ? 0 : nm[d.code];
      if (Math.abs(need - d.qty) < EPS) return;
      var a = { docId: d.id, type: d.type, no: d.no, code: d.code, name: d.name, unit: d.unit, before: d.qty, after: d.qty, done: d.done, rule: '', result: '', kind: 'auto', newQty: d.qty, remove: false };
      var delta = r4(need - d.qty);
      var doneLabel = d.type === '用料清单' ? '已领' : (d.type === '采购订单' ? '已收' : '已入库');

      if (d.type === '计划订单' || d.type === '采购申请单') {
        if (need === 0) { a.rule = 'A6'; a.result = '未执行，自动作废'; a.remove = true; a.after = 0; }
        else { a.rule = 'A2'; a.result = '未执行，自动改为 ' + need; a.newQty = need; a.after = need; }
      } else if (need === 0) {                                    /* 子项被删除 */
        if (d.done === 0) {
          a.rule = 'A6'; a.remove = true; a.after = 0;
          a.result = d.type === '用料清单' ? '未领料，自动删除这一行' : '未执行，自动关闭';
        } else {
          a.rule = 'A6'; a.kind = 'todo'; a.newQty = d.done; a.after = d.done;
          a.result = '保留该行，数量改为' + doneLabel + '数 ' + d.done + '，提醒人工处理';
          todos.push({ docNo: d.no, type: d.type, name: d.name, desc: d.name + '：' + doneLabel + ' ' + d.done + d.unit + '，但订单已不需要该物料', suggest: d.type === '用料清单' ? '用 PDA「调拨退料」把已领的 ' + d.done + d.unit + ' 退回仓库' : '剩余已收货物转库存，由采购决定是否退供应商' });
        }
      } else if (delta > 0) {                                     /* 需求增加 */
        if (d.type === '采购订单' && d.done >= d.qty) {
          a.rule = 'A3'; a.kind = 'info'; a.result = '原单已收完，不动；增量 +' + delta + d.unit + ' 交 MRP 补投';
          mrpAdd.push({ code: d.code, name: d.name, unit: d.unit, qty: delta, why: '原采购订单已收完，增量补投' });
        } else {
          a.rule = d.type === '采购订单' ? 'A3 / A7' : 'A3'; a.newQty = need; a.after = need;
          a.result = (d.type === '用料清单' ? '用料数量' : '数量') + '上调为 ' + need + (d.done ? '（' + doneLabel + ' ' + d.done + ' 不动）' : '') + (d.type === '采购订单' ? '，重新提交审核' : '');
        }
      } else {                                                    /* 需求减少 */
        if (need >= d.done) {
          a.rule = d.type === '采购订单' ? 'A4 / A7' : 'A4'; a.newQty = need; a.after = need;
          a.result = '数量下调为 ' + need + (d.done ? '（' + doneLabel + ' ' + d.done + ' 不动）' : '') + (d.type === '采购订单' ? '，重新提交审核' : '');
        } else {
          var over = r4(d.done - need);
          a.rule = d.type === '采购订单' ? 'A4 / A7' : 'A4'; a.kind = 'todo'; a.newQty = d.done; a.after = d.done;
          a.result = '只能减到' + doneLabel + '数 ' + d.done + '；多出 ' + over + d.unit + ' 列入待人工处理';
          todos.push({ docNo: d.no, type: d.type, name: d.name, desc: d.name + '：' + doneLabel + ' ' + d.done + d.unit + '，订单新需求只有 ' + need + d.unit + '，多出 ' + over + d.unit,
            suggest: d.type === '用料清单' ? '用 PDA「调拨退料」退回仓库 ' + over + d.unit : (d.type === '采购订单' ? '多收的 ' + over + d.unit + ' 留作库存，MRP 下次自动抵扣' : '多入库的 ' + over + d.unit + ' 转成库存') });
        }
      }
      actions.push(a);
    });

    /* 新增子项：用料清单追加行；采购/委外交 MRP 补投 */
    Object.keys(nm).forEach(function (c) {
      if (c === newOrder.matCode) return;
      var has = st.docs.some(function (d) { return d.code === c && d.type !== '用料清单' && d.status !== '已关闭' && d.status !== '已作废'; });
      var hasLine = st.docs.some(function (d) { return d.code === c && d.type === '用料清单'; });
      var b = newOrder.bom.filter(function (x) { return x.code === c; })[0];
      if (!b || nm[c] <= 0) return;
      if (!hasLine) {
        actions.push({ docId: '', type: '用料清单', no: b.lvl === 2 ? 'MO-261127-002' : 'MO-261127-001', code: c, name: b.name, unit: b.unit, before: 0, after: nm[c], done: 0, rule: 'A5', kind: 'auto', result: '新增用料行 ' + nm[c] + b.unit + '，领料时照常领', newQty: nm[c], addLine: true, lvl: b.lvl });
      }
      if (!has && !hasLine) mrpAdd.push({ code: c, name: b.name, unit: b.unit, qty: nm[c], why: '新增子项，等 MRP 运算后生成请购/采购' });
    });
    mrpAdd.forEach(function (m) {
      var already = actions.some(function (a) { return a.type === '采购订单' && a.code === m.code && a.kind === 'info'; });
      if (already) return;
      actions.push({ docId: '', type: m.why.indexOf('新增') === 0 ? '计划订单' : '采购订单', no: '（待 MRP 投出）', code: m.code, name: m.name, unit: m.unit, before: 0, after: m.qty, done: 0, rule: m.why.indexOf('新增') === 0 ? 'A5' : 'A3', kind: 'info', result: '增量 +' + m.qty + m.unit + '，' + m.why, newQty: 0, mrpOnly: true });
    });

    /* 条码（A9） */
    st.orderBarcodes.forEach(function (b) {
      if (b.status !== '有效') return;
      if (!changedCodes[b.code]) return;
      if (b.used) bars.push({ no: b.no, name: b.name, qty: b.qty, rule: 'A9', kind: 'info', result: '已出入库使用，不动', void: false });
      else bars.push({ no: b.no, name: b.name, qty: b.qty, rule: 'A9', kind: 'todo', result: '标记「作废待处理」，可按新数量重新生成', void: true });
    });

    actions.sort(function (x, y) { return TYPE_ORDER.indexOf(x.type) - TYPE_ORDER.indexOf(y.type); });

    var fail = null;
    if (opts && opts.fail) {
      var f = actions.filter(function (a) { return a.type === '采购订单' && a.kind !== 'info'; })[0] || actions.filter(function (a) { return a.kind !== 'info'; })[0];
      if (f) fail = { no: f.no, type: f.type, name: f.name, msg: f.type + ' ' + f.no + '（' + f.name + '）正被其他用户锁定，无法修改' };
    }
    return { diff: diffOrder(st.order, newOrder), actions: actions, todos: todos, mrpAdd: mrpAdd, bars: bars, fail: fail };
  }

  /* 真正落库（要么全成功，要么整体回滚：失败时只记日志，不动数据） */
  function applyChange(newOrder, sim) {
    var st = state(), t = now(), logId = uid('LG');
    if (sim.fail) {
      st.logs.unshift({ id: logId, time: t, billNo: st.order.billNo, user: '李业务', result: '失败·已回滚', summary: sim.diff.map(function (x) { return x.what; }).join('、'), diff: sim.diff, actions: sim.actions, bars: sim.bars, note: '联动「' + sim.fail.msg + '」，整笔回滚，销售订单未保存、下游单据均未改动。' });
      save();
      return { ok: false, logId: logId };
    }
    sim.actions.forEach(function (a) {
      if (a.addLine) {
        st.docs.push({ id: uid('D'), type: '用料清单', no: a.no, code: a.code, name: a.name, unit: a.unit, qty: a.newQty, done: 0, status: '未领料' });
        return;
      }
      if (a.mrpOnly) return;
      var idx = -1;
      st.docs.forEach(function (d, i) { if (d.id === a.docId) idx = i; });
      if (idx < 0) return;
      var d = st.docs[idx];
      if (a.remove) {
        if (d.type === '用料清单') st.docs.splice(idx, 1);
        else { d.qty = 0; d.status = d.type === '计划订单' || d.type === '采购申请单' ? '已作废' : '已关闭'; }
      } else if (a.kind !== 'info') {
        d.qty = a.newQty;
        if (d.type === '采购订单' && d.status.indexOf('已审核') === 0) d.status = d.status + '（改后重新提交审核）';
      }
    });
    sim.bars.forEach(function (b) {
      if (!b.void) return;
      st.orderBarcodes.forEach(function (x) { if (x.no === b.no) x.status = '作废待处理'; });
    });
    var oldO = st.order;
    st.order = clone(newOrder);
    sim.todos.forEach(function (x) {
      st.todos.unshift({ id: uid('TD'), time: t, billNo: oldO.billNo, src: '订单协同变更', docNo: x.docNo, type: x.type, desc: x.desc, suggest: x.suggest, state: '待处理' });
    });
    sim.bars.forEach(function (b) {
      if (b.void) st.todos.unshift({ id: uid('TD'), time: t, billNo: oldO.billNo, src: '订单协同变更', docNo: b.no, type: '条码', desc: '条码 ' + b.no + '（' + b.name + ' ' + b.qty + '）尚未使用，已标记作废待处理', suggest: '在条码模块按新数量重新生成条码', state: '待处理' });
    });
    sim.mrpAdd.forEach(function (m) {
      st.todos.unshift({ id: uid('TD'), time: t, billNo: oldO.billNo, src: '订单协同变更', docNo: '（MRP 补投）', type: '提示', desc: m.name + ' 需补投 ' + m.qty + m.unit + '（' + m.why + '）', suggest: '下次运行 MRP 时自动生成，无需手工建单', state: '待处理' });
    });
    st.logs.unshift({ id: logId, time: t, billNo: oldO.billNo, user: '李业务', result: '成功', summary: sim.diff.map(function (x) { return x.what; }).join('、'), diff: sim.diff, actions: sim.actions, bars: sim.bars, note: sim.todos.length ? '有 ' + sim.todos.length + ' 项已转入待人工处理清单。' : '全部自动联动完成。' });
    syncBoard();
    save();
    return { ok: true, logId: logId };
  }

  /* 把订单相关工单的数量/入库同步到进度看板 */
  function syncBoard() {
    var st = state();
    st.board.forEach(function (o) {
      if (o.soNo !== st.order.billNo) return;
      o.rows.forEach(function (r) {
        st.docs.forEach(function (d) {
          if (d.type === '生产工单' && d.no === r.moNo) r.qty = d.qty;
        });
      });
    });
  }

  /* ================= 第2项：MRP 运算前清理（B1） ================= */
  function mrpJudge(m) {
    if (m.closed) return { ok: false, closed: true, reason: '已自动关闭' };
    var noDemand = m.soState !== '订单有效';
    var notStarted = m.state === '未开工' || m.state === '已下达';
    var untouched = m.picked === 0 && m.reported === 0 && m.stocked === 0;
    if (noDemand && notStarted && untouched) return { ok: true, reason: '无订单需求 · 未开工 · 无领料汇报入库' };
    if (!noDemand) return { ok: false, reason: '有销售订单需求，保留' };
    var why = [];
    if (!notStarted) why.push('已开工');
    if (m.picked > 0) why.push('已领料 ' + m.picked);
    if (m.reported > 0) why.push('已汇报 ' + m.reported);
    if (m.stocked > 0) why.push('已入库 ' + m.stocked);
    return { ok: false, reason: '无订单需求但' + why.join('、') + '，不自动关，转人工' };
  }

  g.LJ = {
    state: state, save: save, reset: reset, reload: reload, clone: clone, now: now, ymd: ymd, r4: r4, uid: uid,
    mat: mat, invQty: invQty, invAdd: invAdd, dullOf: dullOf,
    needMap: needMap, simulate: simulate, applyChange: applyChange, syncBoard: syncBoard, mrpJudge: mrpJudge
  };
})(window);
