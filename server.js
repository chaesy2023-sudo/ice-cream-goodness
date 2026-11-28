<!doctype html>
<html lang="th">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>ICE CREAM GANG — คะแนนความดี</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Kanit:wght@400;500;700;800&family=Prompt:wght@400;500;600;700&display=swap');
    :root { --p:#ff1593; --y:#ffd900; --b:#08070a; }
    * { box-sizing:border-box; }
    body { margin:0; background:#070609; color:#fff; font-family:Kanit,Prompt,sans-serif; }
    body:before { content:""; position:fixed; inset:0; z-index:-1; background:radial-gradient(circle at 50% 15%,#ff159340,transparent 35%),radial-gradient(circle at 20% 80%,#ffd9001f,transparent 28%),#070609; }
    .wrap { width:min(1100px,92%); margin:auto; }
    .top { padding:20px 0; display:flex; justify-content:space-between; align-items:center; }
    .brand { display:flex; align-items:center; gap:12px; }
    .brand img { width:58px; filter:drop-shadow(0 0 14px #ff159399); }
    h1 { font-size:24px; margin:0; }
    .sub, .note { font:12px Prompt; color:#aaa; }
    .admin { border:1px solid var(--p); background:#140b12; color:#fff; border-radius:99px; padding:9px 15px; cursor:pointer; }
    .hero { display:grid; grid-template-columns:1fr 420px; gap:30px; align-items:center; padding:35px 0; }
    .hero h2 { font-size:clamp(42px,7vw,78px); line-height:.9; margin:0; text-shadow:4px 4px #ff1593,-3px -3px #000; }
    .hero h2 span { color:var(--y); }
    .hero p { color:#d5ccd5; font:16px Prompt; }
    .logo { width:100%; filter:drop-shadow(0 0 30px #ff159355); }
    .box { background:#120f14; border:1px solid #3b2938; border-radius:20px; padding:20px; }
    .row { display:flex; gap:9px; }
    .input, .select { background:#08070a; border:1px solid #473543; color:#fff; border-radius:11px; padding:11px 12px; font:14px Prompt; }
    .input { flex:1; }
    .btn { border:0; border-radius:11px; padding:11px 17px; font:700 15px Kanit; cursor:pointer; }
    .pink { background:var(--p); color:#fff; }
    .yellow { background:var(--y); color:#111; }
    .ghost { background:#241923; color:#fff; border:1px solid #4b3545; }
    .stats { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; }
    .stat { background:#120f14; border:1px solid #332536; border-radius:16px; padding:17px; }
    .stat b { display:block; color:var(--y); font-size:30px; }
    .stat span { color:#aaa; font:12px Prompt; }
    .section { margin:32px 0; }
    .title { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; }
    .member { display:grid; grid-template-columns:48px 1fr auto; gap:13px; align-items:center; background:#120f14; border:1px solid #2f2430; border-radius:15px; padding:13px 16px; margin:9px 0; }
    .rank { width:38px; height:38px; border-radius:50%; display:grid; place-items:center; background:#241d26; font-weight:800; }
    .member:nth-child(1) .rank { background:var(--y); color:#111; }
    .name { font-size:18px; font-weight:700; }
    .score { font-size:26px; color:var(--p); font-weight:800; }
    .result { margin-top:12px; }
    .card { border:1px solid var(--p); border-radius:14px; padding:15px; background:#170d15; margin-top:8px; }
    .big { font-size:42px; color:var(--y); font-weight:800; }
    .modal { position:fixed; inset:0; background:#000c; display:none; align-items:center; justify-content:center; padding:20px; z-index:99; }
    .modal.show { display:flex; }
    .panel { width:min(860px,100%); max-height:90vh; overflow:auto; background:#100d12; border:1px solid var(--p); border-radius:20px; padding:23px; }
    .close { float:right; background:none; border:0; color:#aaa; font-size:25px; cursor:pointer; }

    /* แถวแอดมินแบบมีช่องกรอกเหตุผลก่อนกดบันทึก */
    .adminrow { display:grid; grid-template-columns:1.2fr 95px 1.6fr auto; gap:8px; align-items:center; background:#171218; border:1px solid #302431; padding:10px; border-radius:12px; margin:8px 0; }
    .adminrow input { background:#09070a; border:1px solid #3d2e3a; color:#fff; border-radius:8px; padding:9px; width:100%; font:14px Prompt; }
    .adminrow input.reason-box { border-color:#5e3552; }
    .adminrow input.reason-box:focus { outline:none; border-color:var(--p); }
    .danger { background:#3b131e; color:#ff8ea0; border:1px solid #6c2637; }
    .footer { text-align:center; color:#6d646e; font:12px Prompt; padding:40px; }
    .empty { text-align:center; padding:25px; color:#9d939e; border:1px dashed #443344; border-radius:15px; }

    /* สไตล์ส่วนประวัติย้อนหลัง */
    .filter-bar { display:flex; gap:8px; margin:12px 0; flex-wrap:wrap; }
    .log-item { display:flex; justify-content:space-between; align-items:center; gap:12px; background:#120f14; border:1px solid #2f2430; border-left:4px solid var(--p); border-radius:12px; padding:13px 16px; margin:8px 0; }
    .log-item.plus { border-left-color:#00e676; }
    .log-item.minus { border-left-color:#ff3d71; }
    .log-right { text-align:right; }
    .log-diff { font-weight:800; font-size:19px; white-space:nowrap; }
    .log-diff.plus { color:#00e676; }
    .log-diff.minus { color:#ff3d71; }
    .log-reason { color:#eee; font:14px Prompt; margin-top:3px; }
    .del-log { background:none; border:1px solid #552532; color:#ff8ea0; border-radius:6px; padding:3px 8px; font:11px Prompt; cursor:pointer; margin-top:4px; }

    @media(max-width:760px) {
      .hero { grid-template-columns:1fr; }
      .logo { max-width:300px; margin:auto; display:block; }
      .stats { grid-template-columns:1fr; }
      .row { flex-direction:column; }
      .adminrow { grid-template-columns:1fr; }
      .member { grid-template-columns:40px 1fr auto; }
      .log-item { flex-direction:column; align-items:flex-start; }
      .log-right { text-align:left; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="top">
      <div class="brand">
        <img src="logo.png">
        <div>
          <h1>ICE CREAM GANG</h1>
          <div class="sub">GOOD DEED SCORE SYSTEM • ONLINE SERVER</div>
        </div>
      </div>
      <button class="admin" onclick="openAdmin()">⚙ ADMIN</button>
    </header>

    <section class="hero">
      <div>
        <h2>คะแนนความดี<br><span>ICE CREAM</span></h2>
        <p>สมาชิกไม่ต้องสมัครและไม่ต้องล็อกอิน แค่ค้นหาชื่อก็เช็กคะแนนและประวัติย้อนหลังได้จากลิงก์เดียวกันทุกเครื่อง</p>
        <div class="box">
          <b>🔎 เช็กคะแนนของฉัน</b>
          <div class="row" style="margin-top:12px">
            <input id="q" class="input" placeholder="พิมพ์ชื่อสมาชิก..." oninput="search()">
            <button class="btn pink" onclick="search()">ค้นหา</button>
          </div>
          <div id="result" class="result"></div>
        </div>
      </div>
      <img class="logo" src="logo.png">
    </section>

    <section class="stats">
      <div class="stat"><b id="count">0</b><span>สมาชิกทั้งหมด</span></div>
      <div class="stat"><b id="total">0</b><span>คะแนนรวม</span></div>
      <div class="stat"><b id="top">0</b><span>คะแนนสูงสุด</span></div>
    </section>

    <section class="section">
      <div class="title">
        <h3>🏆 อันดับสมาชิก</h3>
        <button class="btn ghost" onclick="refreshAll()">รีเฟรช</button>
      </div>
      <div id="list"></div>
    </section>

    <section class="section">
      <div class="title">
        <h3>📋 ประวัติการหัก / เพิ่มคะแนนย้อนหลัง</h3>
        <span class="note" id="logCount">ทั้งหมด 0 รายการ</span>
      </div>
      <div class="filter-bar">
        <input id="logSearch" class="input" placeholder="ค้นหาชื่อหรือเหตุผลในประวัติ..." oninput="renderLogs()">
        <select id="logType" class="select" onchange="renderLogs()">
          <option value="all">ทั้งหมด (หัก + เพิ่ม)</option>
          <option value="minus">เฉพาะถูกหักคะแนน (-)</option>
          <option value="plus">เฉพาะได้คะแนนเพิ่ม (+)</option>
        </select>
      </div>
      <div id="logsList"></div>
    </section>

    <div class="footer">ICE CREAM GANG • ข้อมูลเก็บบนเซิร์ฟเวอร์</div>
  </div>

  <!-- หน้าต่าง Admin -->
  <div id="modal" class="modal">
    <div class="panel">
      <button class="close" onclick="closeAdmin()">×</button>
      <h2>⚙ แผงควบคุม ADMIN</h2>
      <div id="login">
        <div class="note">สมาชิกไม่ต้องเข้าสู่ระบบ • เฉพาะแอดมินเท่านั้น</div>
        <input id="pw" type="password" class="input" style="width:100%;margin-top:10px" placeholder="รหัสแอดมิน">
        <button class="btn pink" style="margin-top:10px" onclick="login()">เข้าสู่แอดมิน</button>
        <div class="note" style="margin-top:10px">รหัสเริ่มต้น: ICEADMIN2026</div>
      </div>
      <div id="admin" style="display:none">
        <div class="row">
          <input id="newName" class="input" placeholder="ชื่อสมาชิก">
          <input id="newScore" class="input" type="number" value="0">
          <button class="btn pink" onclick="add()">＋ เพิ่มสมาชิก</button>
        </div>
        <div style="margin:12px 0">
          <button class="btn ghost" onclick="changePw()">เปลี่ยนรหัสแอดมิน</button>
          <button class="btn ghost" onclick="logout()">ออกจากแอดมิน</button>
        </div>
        <div class="note" style="margin-bottom:8px">* ปรับตัวเลขคะแนน และพิมพ์ <b>เหตุผลการหัก/เพิ่มคะแนน</b> ในช่องด้านหลังก่อนกด "บันทึก"</div>
        <div id="adminList"></div>
      </div>
    </div>
  </div>

  <script>
    let members = [];
    let logs = [];
    let isAdmin = false;
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    async function api(url, opt) {
      let r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opt });
      let d = await r.json().catch(() => ({}));
      if (!r.ok) throw Error(d.error || 'เกิดข้อผิดพลาด');
      return d;
    }

    async function loadMembers() {
      members = await api('/api/members');
      document.getElementById('count').textContent = members.length;
      document.getElementById('total').textContent = members.reduce((s, x) => s + Number(x.score || 0), 0);
      document.getElementById('top').textContent = members[0]?.score || 0;
      document.getElementById('list').innerHTML = members.length
        ? members.map((x, i) => `<div class="member"><div class="rank">${i + 1}</div><div><div class="name">${esc(x.name)}</div><div class="note">สมาชิก ICE CREAM GANG</div></div><div class="score">${Number(x.score || 0)} แต้ม</div></div>`).join('')
        : '<div class="empty">ยังไม่มีสมาชิก</div>';
    }

    async function loadLogs() {
      logs = await api('/api/logs');
      renderLogs();
    }

    function renderLogs() {
      const kw = document.getElementById('logSearch').value.trim().toLowerCase();
      const type = document.getElementById('logType').value;

      const filtered = logs.filter(l => {
        const matchType = type === 'all' || (type === 'minus' && l.diff < 0) || (type === 'plus' && l.diff > 0);
        const matchKw = !kw || l.memberName.toLowerCase().includes(kw) || l.reason.toLowerCase().includes(kw);
        return matchType && matchKw;
      });

      document.getElementById('logCount').textContent = `แสดง ${filtered.length} จาก ${logs.length} รายการ`;
      document.getElementById('logsList').innerHTML = filtered.length
        ? filtered.map(l => {
            const isMinus = l.diff < 0;
            const sign = l.diff > 0 ? '+' : '';
            const scoreTrail = (l.oldScore !== undefined && l.newScore !== undefined)
              ? `<div class="note">(${l.oldScore} → ${l.newScore} แต้ม)</div>` : '';
            const delBtn = isAdmin ? `<button class="del-log" onclick="delLog(${l.id})">ลบประวัติ</button>` : '';
            return `
              <div class="log-item ${isMinus ? 'minus' : 'plus'}">
                <div>
                  <div class="name" style="font-size:16px">${esc(l.memberName)} <span class="note">• ${esc(l.time)}</span></div>
                  <div class="log-reason">เหตุผล: <b>${esc(l.reason)}</b></div>
                </div>
                <div class="log-right">
                  <div class="log-diff ${isMinus ? 'minus' : 'plus'}">${sign}${l.diff} แต้ม</div>
                  ${scoreTrail}
                  ${delBtn}
                </div>
              </div>
            `;
          }).join('')
        : '<div class="empty">ไม่พบประวัติรายการ</div>';
    }

    async function refreshAll() {
      let me = await api('/api/me').catch(() => ({ admin: false }));
      isAdmin = !!me.admin;
      await Promise.all([loadMembers(), loadLogs()]);
    }

    function search() {
      let q = document.getElementById('q').value.trim().toLowerCase();
      let m = members.filter(x => x.name.toLowerCase().includes(q));
      document.getElementById('result').innerHTML = !q ? '' : m.length ? m.map(x => {
        let myLogs = logs.filter(l => l.memberId === x.id || l.memberName === x.name);
        let logHtml = myLogs.length
          ? `<div style="margin-top:10px;border-top:1px solid #3b2938;padding-top:8px;max-height:160px;overflow:auto">
              <div class="note" style="margin-bottom:4px">ประวัติย้อนหลังทั้งหมด (${myLogs.length} รายการ):</div>
              ${myLogs.map(l => `<div style="font:13px Prompt;margin:4px 0;color:${l.diff < 0 ? '#ff8ea0' : '#69f0ae'}">${l.diff > 0 ? '+' : ''}${l.diff} แต้ม — ${esc(l.reason)} <span class="note">[${esc(l.time)}]</span></div>`).join('')}
            </div>`
          : '<div class="note" style="margin-top:8px">ยังไม่มีประวัติการหัก/เพิ่มคะแนน</div>';
        return `<div class="card"><div class="note">คะแนนของสมาชิก</div><div class="name">${esc(x.name)}</div><div class="big">${Number(x.score || 0)} <span style="font-size:16px;color:#fff">คะแนน</span></div>${logHtml}</div>`;
      }).join('') : '<div class="empty">ไม่พบสมาชิก</div>';
    }

    function openAdmin() { document.getElementById('modal').classList.add('show'); checkAdmin(); }
    function closeAdmin() { document.getElementById('modal').classList.remove('show'); }

    async function checkAdmin() {
      let x = await api('/api/me');
      isAdmin = !!x.admin;
      document.getElementById('login').style.display = isAdmin ? 'none' : 'block';
      document.getElementById('admin').style.display = isAdmin ? 'block' : 'none';
      if (isAdmin) renderAdmin();
      renderLogs();
    }

    async function login() {
      try {
        await api('/api/login', { method: 'POST', body: JSON.stringify({ password: document.getElementById('pw').value }) });
        await checkAdmin();
      } catch (e) { alert(e.message); }
    }

    async function logout() {
      await api('/api/logout', { method: 'POST' });
      checkAdmin();
    }

    async function add() {
      try {
        await api('/api/members', { method: 'POST', body: JSON.stringify({ name: document.getElementById('newName').value, score: document.getElementById('newScore').value }) });
        document.getElementById('newName').value = '';
        document.getElementById('newScore').value = 0;
        await refreshAll();
        renderAdmin();
      } catch (e) { alert(e.message); }
    }

    // แสดงช่องให้แอดมินพิมพ์เหตุผลก่อนกดบันทึกในแต่ละแถว
    function renderAdmin() {
      document.getElementById('adminList').innerHTML = members.map(x => `
        <div class="adminrow">
          <input id="n${x.id}" value="${esc(x.name)}" placeholder="ชื่อสมาชิก">
          <input id="s${x.id}" type="number" value="${x.score}" placeholder="คะแนน">
          <input id="r${x.id}" class="reason-box" placeholder="พิมพ์เหตุผลก่อนหัก/เพิ่มคะแนน...">
          <div>
            <button class="btn yellow" onclick="saveM(${x.id})">บันทึก</button>
            <button class="btn danger" onclick="delM(${x.id})">ลบ</button>
          </div>
        </div>
      `).join('');
    }

    async function saveM(id) {
      try {
        const oldMember = members.find(m => m.id === id);
        const newName = document.getElementById('n' + id).value;
        const newScore = Number(document.getElementById('s' + id).value);
        const reasonInput = document.getElementById('r' + id);
        const reason = reasonInput.value.trim();

        // บังคับให้กรอกเหตุผลก่อนหากมีการหักคะแนน
        if (oldMember && newScore < Number(oldMember.score) && !reason) {
          alert(`กรุณาพิมพ์เหตุผลการหักคะแนนของ "${oldMember.name}" ในช่องเหตุผลก่อนกดบันทึก!`);
          reasonInput.focus();
          return;
        }

        await api('/api/members/' + id, {
          method: 'PATCH',
          body: JSON.stringify({ name: newName, score: newScore, reason: reason })
        });
        await refreshAll();
        renderAdmin();
      } catch (e) { alert(e.message); }
    }

    async function delM(id) {
      if (!confirm('ลบสมาชิกนี้ใช่ไหม?')) return;
      try {
        await api('/api/members/' + id, { method: 'DELETE' });
        await refreshAll();
        renderAdmin();
      } catch (e) { alert(e.message); }
    }

    async function delLog(id) {
      if (!confirm('ลบรายการประวัตินี้ออกจากระบบใช่ไหม?')) return;
      try {
        await api('/api/logs/' + id, { method: 'DELETE' });
        await refreshAll();
      } catch (e) { alert(e.message); }
    }

    async function changePw() {
      let p = prompt('รหัสใหม่อย่างน้อย 6 ตัว');
      if (!p) return;
      try {
        await api('/api/admin/password', { method: 'POST', body: JSON.stringify({ password: p }) });
        alert('เปลี่ยนรหัสแล้ว');
      } catch (e) { alert(e.message); }
    }

    refreshAll();
  </script>
</body>
</html>
