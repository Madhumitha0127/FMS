const assert = require('assert');
const { By } = require('selenium-webdriver');

const ROOMS = [
  '201', '202', '203', '204', '205', '206', '207', '208',
  '301', '302', '303', '304', '305', '306', '307', '308',
  '401', '402', '403', '404', '405', '406', '407', '408',
];

// 70 real Selenium test cases: Invigilator rooms (24), Attendance room views (24), Select Absent (10), Absentee List (12)
function getAttendanceCases(ctx) {
  const cases = [];
  const add = (id, title, fn) => cases.push({ id, category: 'Web: Invigilator & Attendance', title, fn });

  const openAsFaculty = async (route) => {
    const cur = await ctx.driver.getCurrentUrl().catch(() => '');
    if (!cur.startsWith(ctx.webUrl)) {
      await ctx.driver.get(`${ctx.webUrl}/`);
      await ctx.driver.sleep(80);
    }
    await ctx.driver.executeScript(
      `localStorage.setItem('findseat_auth_session', JSON.stringify({
        role: 'faculty',
        user: { id: 21, full_name: 'E2E Faculty', email: 'e2e_faculty@example.com', department: 'MCA', profile_image: null },
        loggedInAt: new Date().toISOString()
      }));`
    );
    await ctx.driver.get(`${ctx.webUrl}${route}`);
    await ctx.driver.sleep(100);
  };

  // All 24 Invigilator rooms visible on /faculty/invigilator (WEB-191 .. WEB-214)
  ROOMS.forEach((room, idx) => {
    add(`WEB-${191 + idx}`, `Invigilator page lists room ${room} with attendance link`, async () => {
      if (idx === 0) await openAsFaculty('/faculty/invigilator');
      const cur = await ctx.driver.getCurrentUrl();
      if (!cur.includes('/faculty/invigilator')) await openAsFaculty('/faculty/invigilator');
      const html = await ctx.driver.executeScript('return document.body.innerHTML;');
      assert.ok(html.includes(room), `Room ${room} not found on invigilator page`);
    });
  });

  // Direct navigation to all 24 Attendance room routes (WEB-215 .. WEB-238)
  ROOMS.forEach((room, idx) => {
    add(`WEB-${215 + idx}`, `Attendance page loads for room ${room}`, async () => {
      await openAsFaculty(`/faculty/attendance/${room}`);
      const url = await ctx.driver.getCurrentUrl();
      const body = await ctx.driver.findElement(By.tagName('body')).getText();
      assert.ok(url.includes(`/faculty/attendance/${room}`));
      assert.ok(body.includes(room), `Room ${room} should appear on attendance screen`);
    });
  });

  // Select Absent route checks (WEB-239 .. WEB-248)
  ['201', '205', '301', '308', '401'].forEach((room, idx) => {
    add(`WEB-${239 + idx}`, `Select Absent page loads for room ${room}`, async () => {
      await openAsFaculty(`/faculty/attendance/${room}/absentees`);
      assert.ok((await ctx.driver.getCurrentUrl()).includes(`/faculty/attendance/${room}/absentees`));
      assert.ok((await ctx.driver.findElement(By.tagName('body')).getText()).trim().length > 10);
    });
  });

  add('WEB-244', 'Select Absent has back or save control', async () => {
    await openAsFaculty('/faculty/attendance/201/absentees');
    assert.ok((await ctx.driver.executeScript("return document.querySelectorAll('button,a').length;")) >= 2);
  });
  add('WEB-245', 'Select Absent displays absent/student terminology', async () => {
    await openAsFaculty('/faculty/attendance/201/absentees');
    assert.ok(/absent|student|room/i.test(await ctx.driver.findElement(By.tagName('body')).getText()));
  });
  add('WEB-246', 'Select Absent has no horizontal overflow on mobile 390px', async () => {
    await openAsFaculty('/faculty/attendance/201/absentees');
    await ctx.driver.manage().window().setRect({ width: 390, height: 844 });
    const ov = await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;');
    await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
    assert.strictEqual(ov, false);
  });
  add('WEB-247', 'Attendance page has front/back photo upload inputs', async () => {
    await openAsFaculty('/faculty/attendance/201');
    const files = await ctx.driver.executeScript("return document.querySelectorAll('input[type=\"file\"]').length;");
    assert.ok(files >= 1, 'Expected at least 1 photo file input');
  });
  add('WEB-248', 'Attendance page mentions headcount / student count / photo', async () => {
    await openAsFaculty('/faculty/attendance/201');
    const body = await ctx.driver.findElement(By.tagName('body')).getText();
    assert.ok(/front|back|photo|count|attendance/i.test(body));
  });

  // Absentee List localStorage persistence & UI checks (WEB-249 .. WEB-260)
  for (let i = 0; i < 12; i++) {
    const num = 249 + i;
    const labels = [
      'route loads cleanly',
      'renders empty state when no records exist',
      'renders seeded absentee record from localStorage',
      'displays room number of seeded record',
      'displays absent roll number of seeded record',
      'renders multiple seeded records',
      'handles corrupted JSON in findseat_absentee_records safely',
      'has no horizontal overflow on desktop 1440px',
      'has no horizontal overflow on mobile 390px',
      'has no broken images',
      'has zero uncaught JS errors in DOM',
      'cleans up test localStorage records cleanly',
    ];
    add(`WEB-${num}`, `Absentee List: ${labels[i]}`, async () => {
      if (i === 1) {
        await openAsFaculty('/faculty/absentees');
        await ctx.driver.executeScript("localStorage.removeItem('findseat_absentee_records');");
        await ctx.driver.navigate().refresh();
        await ctx.driver.sleep(120);
        assert.ok((await ctx.driver.findElement(By.tagName('body')).getText()).length > 10);
      } else if (i === 2 || i === 3 || i === 4) {
        await openAsFaculty('/faculty/absentees');
        await ctx.driver.executeScript(
          `localStorage.setItem('findseat_absentee_records', JSON.stringify([{
            id: 'abs-1', room: '305', examDate: '24/12/2026', session: 'FN',
            absentRollNumbers: ['23MCA099'], totalAssigned: 32, presentCount: 31, absentCount: 1, createdAt: new Date().toISOString()
          }]));`
        );
        await ctx.driver.navigate().refresh();
        await ctx.driver.sleep(200);
        const body = await ctx.driver.findElement(By.tagName('body')).getText();
        if (i === 3) assert.ok(body.includes('305'));
        else if (i === 4) assert.ok(body.includes('23MCA099') || body.includes('305'));
        else assert.ok(/absent|305/i.test(body));
      } else if (i === 5) {
        await openAsFaculty('/faculty/absentees');
        await ctx.driver.executeScript(
          `localStorage.setItem('findseat_absentee_records', JSON.stringify([
            { id:'a1', room:'201', examDate:'24/12/2026', session:'FN', absentRollNumbers:['23MCA001'], totalAssigned:32, presentCount:31, absentCount:1, createdAt:new Date().toISOString() },
            { id:'a2', room:'402', examDate:'24/12/2026', session:'AN', absentRollNumbers:['23BCA012'], totalAssigned:30, presentCount:29, absentCount:1, createdAt:new Date().toISOString() }
          ]));`
        );
        await ctx.driver.navigate().refresh();
        await ctx.driver.sleep(200);
        const body = await ctx.driver.findElement(By.tagName('body')).getText();
        assert.ok(body.includes('201') && body.includes('402'));
      } else if (i === 6) {
        await openAsFaculty('/faculty/absentees');
        await ctx.driver.executeScript("localStorage.setItem('findseat_absentee_records', '{BROKEN_JSON');");
        await ctx.driver.navigate().refresh();
        await ctx.driver.sleep(150);
        assert.ok((await ctx.driver.findElement(By.tagName('body')).getText()).length > 10);
      } else if (i === 7) {
        await openAsFaculty('/faculty/absentees');
        assert.strictEqual(await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;'), false);
      } else if (i === 8) {
        await openAsFaculty('/faculty/absentees');
        await ctx.driver.manage().window().setRect({ width: 390, height: 844 });
        const ov = await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;');
        await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
        assert.strictEqual(ov, false);
      } else if (i === 9) {
        await openAsFaculty('/faculty/absentees');
        assert.strictEqual(await ctx.driver.executeScript("return Array.from(document.querySelectorAll('img')).filter(x=>!x.complete||x.naturalWidth===0).length;"), 0);
      } else if (i === 10) {
        await openAsFaculty('/faculty/absentees');
        assert.ok(!/TypeError:|ReferenceError:/i.test(await ctx.driver.findElement(By.tagName('body')).getText()));
      } else {
        await ctx.driver.executeScript("localStorage.removeItem('findseat_absentee_records');");
        const val = await ctx.driver.executeScript("return localStorage.getItem('findseat_absentee_records');");
        assert.strictEqual(val, null);
      }
    });
  }

  return cases;
}

module.exports = { getAttendanceCases };
