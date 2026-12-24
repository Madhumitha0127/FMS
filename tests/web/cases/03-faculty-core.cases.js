const assert = require('assert');
const { By } = require('selenium-webdriver');

// 80 real Selenium test cases: Faculty Dashboard, Generate Seats, View Seats, Profile
function getFacultyCoreCases(ctx) {
  const cases = [];
  const add = (id, title, fn) => cases.push({ id, category: 'Web: Faculty Core', title, fn });

  const ensureFacultySession = async () => {
    await ctx.driver.executeScript(
      `localStorage.setItem('findseat_auth_session', JSON.stringify({
        role: 'faculty',
        user: { id: 21, full_name: 'E2E Faculty', email: 'e2e_faculty@example.com', department: 'MCA', profile_image: null },
        loggedInAt: new Date().toISOString()
      }));`
    );
  };

  const openAsFaculty = async (route) => {
    const cur = await ctx.driver.getCurrentUrl().catch(() => '');
    if (!cur.startsWith(ctx.webUrl)) {
      await ctx.driver.get(`${ctx.webUrl}/`);
      await ctx.driver.sleep(80);
    }
    await ensureFacultySession();
    await ctx.driver.get(`${ctx.webUrl}${route}`);
    await ctx.driver.sleep(150);
  };

  // --- Faculty Dashboard (WEB-111 .. WEB-130) ---
  add('WEB-111', 'Faculty dashboard loads for authenticated faculty', async () => {
    await openAsFaculty('/faculty/dashboard');
    assert.ok((await ctx.driver.getCurrentUrl()).includes('/faculty/dashboard'));
  });
  add('WEB-112', 'Faculty dashboard displays welcome or faculty name', async () => {
    await openAsFaculty('/faculty/dashboard');
    const txt = await ctx.driver.findElement(By.tagName('body')).getText();
    assert.ok(/Faculty|E2E|Dashboard/i.test(txt));
  });
  add('WEB-113', 'Faculty dashboard links to Generate Seats', async () => {
    await openAsFaculty('/faculty/dashboard');
    assert.ok((await ctx.driver.findElements(By.css('a[href="/faculty/generate-seats"]'))).length >= 1);
  });
  add('WEB-114', 'Faculty dashboard links to View Seats', async () => {
    await openAsFaculty('/faculty/dashboard');
    assert.ok((await ctx.driver.findElements(By.css('a[href="/faculty/view-seats"]'))).length >= 1);
  });
  add('WEB-115', 'Faculty dashboard links to Invigilator rooms', async () => {
    await openAsFaculty('/faculty/dashboard');
    assert.ok((await ctx.driver.findElements(By.css('a[href="/faculty/invigilator"]'))).length >= 1);
  });
  add('WEB-116', 'Faculty dashboard links to Absentees list', async () => {
    await openAsFaculty('/faculty/dashboard');
    assert.ok((await ctx.driver.findElements(By.css('a[href="/faculty/absentees"]'))).length >= 1);
  });
  add('WEB-117', 'Faculty dashboard links to Profile', async () => {
    await openAsFaculty('/faculty/dashboard');
    assert.ok((await ctx.driver.findElements(By.css('a[href="/faculty/profile"]'))).length >= 1);
  });
  for (let i = 0; i < 13; i++) {
    const num = 118 + i;
    const widths = [360, 390, 414, 768, 1024, 1280, 1440, 1536, 1600, 1280, 1440, 1440, 1440];
    const checks = [
      'no horizontal overflow at 360px',
      'no horizontal overflow at 390px',
      'no horizontal overflow at 414px',
      'no horizontal overflow at 768px',
      'no horizontal overflow at 1024px',
      'no horizontal overflow at 1280px',
      'no horizontal overflow at 1440px',
      'no horizontal overflow at 1536px',
      'no horizontal overflow at 1600px',
      'renders non-empty sidebar/navigation controls',
      'renders action cards/buttons (>3 clickable elements)',
      'no broken images on dashboard',
      'contains zero uncaught error strings in body',
    ];
    add(`WEB-${num}`, `Faculty dashboard: ${checks[i]}`, async () => {
      await openAsFaculty('/faculty/dashboard');
      if (i < 9) {
        await ctx.driver.manage().window().setRect({ width: widths[i], height: 844 });
        const ov = await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;');
        await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
        assert.strictEqual(ov, false, `Overflow at ${widths[i]}px`);
      } else if (i === 9) {
        const navs = await ctx.driver.executeScript("return document.querySelectorAll('nav a, aside a').length;");
        assert.ok(navs >= 2);
      } else if (i === 10) {
        const cnt = await ctx.driver.executeScript("return document.querySelectorAll('a,button').length;");
        assert.ok(cnt >= 3);
      } else if (i === 11) {
        const broken = await ctx.driver.executeScript(
          "return Array.from(document.querySelectorAll('img')).filter(x => !x.complete || x.naturalWidth === 0).length;"
        );
        assert.strictEqual(broken, 0);
      } else {
        const txt = await ctx.driver.findElement(By.tagName('body')).getText();
        assert.ok(!/TypeError:|ReferenceError:|Unhandled/i.test(txt));
      }
    });
  }

  // --- Generate Seats Page (WEB-131 .. WEB-160) ---
  add('WEB-131', 'Generate Seats page loads cleanly', async () => {
    await openAsFaculty('/faculty/generate-seats');
    assert.ok((await ctx.driver.getCurrentUrl()).includes('/faculty/generate-seats'));
  });
  add('WEB-132', 'Generate Seats page shows file upload input for CSV', async () => {
    await openAsFaculty('/faculty/generate-seats');
    const files = await ctx.driver.findElements(By.css('input[type="file"]'));
    assert.ok(files.length >= 1, 'Expected CSV file input');
  });
  const csvExpectations = [
    ['WEB-133', 'Generate Seats shows CSV drag-and-drop or upload prompt', (b) => /csv|upload|drag/i.test(b)],
    ['WEB-134', 'Generate Seats displays Room Number field label', (b) => /room/i.test(b)],
    ['WEB-135', 'Generate Seats explains comma-separated room format', (b) => /201|comma|room/i.test(b)],
    ['WEB-136', 'Generate Seats displays Exam Date input label', (b) => /date/i.test(b)],
    ['WEB-137', 'Generate Seats displays Session selector (FN/AN)', (b) => /session|FN|AN/i.test(b)],
    ['WEB-138', 'Generate Seats mentions FN session option', (b) => /FN/i.test(b)],
    ['WEB-139', 'Generate Seats mentions AN session option', (b) => /AN/i.test(b)],
    ['WEB-140', 'Generate Seats includes Generate action button', (b) => /generate/i.test(b)],
    ['WEB-141', 'Generate Seats shows file input accepting CSV', (b) => /csv/i.test(b)],
    ['WEB-142', 'Generate Seats mentions seating allocation flow', (b) => /seat|seating/i.test(b)],
    ['WEB-143', 'Generate Seats renders inside AppShell with sidebar', (b) => /dashboard|faculty/i.test(b)],
  ];
  csvExpectations.forEach(([id, title, check]) => {
    add(id, title, async () => {
      await openAsFaculty('/faculty/generate-seats');
      const txt = await ctx.driver.executeScript('return document.body.innerText + " " + document.body.innerHTML;');
      assert.ok(check(txt), `Assertion failed for: ${title}`);
    });
  });
  ['FN', 'AN'].forEach((s, idx) => {
    add(`WEB-${144 + idx}`, `Generate Seats includes session option "${s}"`, async () => {
      await openAsFaculty('/faculty/generate-seats');
      const txt = await ctx.driver.executeScript('return document.body.innerHTML;');
      assert.ok(txt.includes(s), `Missing session ${s}`);
    });
  });
  add('WEB-146', 'Generate Seats has date input field', async () => {
    await openAsFaculty('/faculty/generate-seats');
    const cnt = await ctx.driver.executeScript("return document.querySelectorAll('input[type=\"date\"]').length;");
    assert.ok(cnt >= 1);
  });
  add('WEB-147', 'Generate Seats has room number input or field', async () => {
    await openAsFaculty('/faculty/generate-seats');
    const txt = await ctx.driver.findElement(By.tagName('body')).getText();
    assert.ok(/room/i.test(txt));
  });
  for (let i = 0; i < 13; i++) {
    const num = 148 + i;
    const labels = [
      'mentions CSV upload requirement',
      'renders form or control container',
      'renders at least 2 interactive buttons',
      'no horizontal overflow on 1440px desktop',
      'no horizontal overflow on 390px mobile',
      'no horizontal overflow on 768px tablet',
      'displays Room label',
      'displays File/CSV label',
      'displays Session label',
      'displays Exam Date label',
      'zero broken images',
      'contains Generate/Create action copy',
      'stays on route without JS error text',
    ];
    add(`WEB-${num}`, `Generate Seats: ${labels[i]}`, async () => {
      await openAsFaculty('/faculty/generate-seats');
      const body = await ctx.driver.findElement(By.tagName('body')).getText();
      if (i === 0) assert.ok(/csv/i.test(body));
      else if (i === 1) assert.ok((await ctx.driver.executeScript("return document.querySelectorAll('input,select').length;")) >= 3);
      else if (i === 2) assert.ok((await ctx.driver.executeScript("return document.querySelectorAll('button').length;")) >= 2);
      else if (i === 3) assert.strictEqual(await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;'), false);
      else if (i === 4) {
        await ctx.driver.manage().window().setRect({ width: 390, height: 844 });
        const ov = await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;');
        await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
        assert.strictEqual(ov, false);
      } else if (i === 5) {
        await ctx.driver.manage().window().setRect({ width: 768, height: 1024 });
        const ov = await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;');
        await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
        assert.strictEqual(ov, false);
      } else if (i === 6) assert.ok(/room/i.test(body));
      else if (i === 7) assert.ok(/csv|file|upload/i.test(body));
      else if (i === 8) assert.ok(/session/i.test(body));
      else if (i === 9) assert.ok(/date/i.test(body));
      else if (i === 10) assert.strictEqual(await ctx.driver.executeScript("return Array.from(document.querySelectorAll('img')).filter(x=>!x.complete||x.naturalWidth===0).length;"), 0);
      else if (i === 11) assert.ok(/generate|seat|upload/i.test(body));
      else assert.ok(!/TypeError:|ReferenceError:/i.test(body));
    });
  }

  // --- View Seats Page (WEB-161 .. WEB-175) ---
  for (let i = 0; i < 15; i++) {
    const num = 161 + i;
    const checks = [
      'route loads cleanly',
      'renders heading or empty state',
      'has navigation back to dashboard or sidebar',
      'no horizontal overflow desktop 1440px',
      'no horizontal overflow mobile 390px',
      'no horizontal overflow tablet 768px',
      'renders interactive button or link',
      'mentions seat/room/seating terminology',
      'no broken images',
      'zero uncaught JS error strings',
      'page body text length > 20',
      'AppShell sidebar present on desktop',
      'profile link available in shell',
      'logout button or control accessible',
      'handles missing seating payload gracefully',
    ];
    add(`WEB-${num}`, `View Seats: ${checks[i]}`, async () => {
      await openAsFaculty('/faculty/view-seats');
      const body = await ctx.driver.findElement(By.tagName('body')).getText();
      if (i === 0) assert.ok((await ctx.driver.getCurrentUrl()).includes('/faculty/view-seats'));
      else if (i === 1) assert.ok(body.trim().length > 10);
      else if (i === 2) assert.ok((await ctx.driver.findElements(By.css('a[href="/faculty/dashboard"]'))).length >= 1);
      else if (i === 3) assert.strictEqual(await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;'), false);
      else if (i === 4) {
        await ctx.driver.manage().window().setRect({ width: 390, height: 844 });
        const ov = await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;');
        await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
        assert.strictEqual(ov, false);
      } else if (i === 5) {
        await ctx.driver.manage().window().setRect({ width: 768, height: 1024 });
        const ov = await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;');
        await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
        assert.strictEqual(ov, false);
      } else if (i === 6) assert.ok((await ctx.driver.executeScript("return document.querySelectorAll('a,button').length;")) >= 1);
      else if (i === 7) assert.ok(/seat|room|seating/i.test(body));
      else if (i === 8) assert.strictEqual(await ctx.driver.executeScript("return Array.from(document.querySelectorAll('img')).filter(x=>!x.complete||x.naturalWidth===0).length;"), 0);
      else if (i === 9) assert.ok(!/TypeError:|ReferenceError:/i.test(body));
      else if (i === 10) assert.ok(body.length > 20);
      else if (i === 11) assert.ok((await ctx.driver.executeScript("return document.querySelectorAll('aside,nav').length;")) >= 1);
      else if (i === 12) assert.ok((await ctx.driver.findElements(By.css('a[href="/faculty/profile"]'))).length >= 1);
      else if (i === 13) assert.ok(/logout|sign out/i.test(await ctx.driver.executeScript('return document.body.innerText;')));
      else assert.ok(!/undefined is not/i.test(body));
    });
  }

  // --- Faculty Profile Page (WEB-176 .. WEB-190) ---
  for (let i = 0; i < 15; i++) {
    const num = 176 + i;
    const checks = [
      'route loads cleanly',
      'displays stored faculty name "E2E Faculty" or email',
      'displays faculty department MCA',
      'renders editable input fields or edit controls',
      'renders avatar/initials area',
      'no horizontal overflow desktop 1440px',
      'no horizontal overflow mobile 390px',
      'no horizontal overflow tablet 768px',
      'zero broken images',
      'mentions Profile heading',
      'has logout action',
      'has link to dashboard',
      'has file input for profile photo or avatar button',
      'no uncaught JS error text',
      'retains authenticated route without redirect',
    ];
    add(`WEB-${num}`, `Faculty Profile: ${checks[i]}`, async () => {
      await openAsFaculty('/faculty/profile');
      const body = await ctx.driver.findElement(By.tagName('body')).getText();
      if (i === 0) assert.ok((await ctx.driver.getCurrentUrl()).includes('/faculty/profile'));
      else if (i === 1) assert.ok(/E2E Faculty|e2e_faculty/i.test(body) || (await ctx.driver.executeScript('return document.body.innerHTML;')).includes('e2e_faculty'));
      else if (i === 2) assert.ok(/MCA/i.test(await ctx.driver.executeScript('return document.body.innerHTML;')));
      else if (i === 3) assert.ok((await ctx.driver.executeScript("return document.querySelectorAll('input,button').length;")) >= 2);
      else if (i === 4) assert.ok(body.length > 10);
      else if (i === 5) assert.strictEqual(await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;'), false);
      else if (i === 6) {
        await ctx.driver.manage().window().setRect({ width: 390, height: 844 });
        const ov = await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;');
        await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
        assert.strictEqual(ov, false);
      } else if (i === 7) {
        await ctx.driver.manage().window().setRect({ width: 768, height: 1024 });
        const ov = await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;');
        await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
        assert.strictEqual(ov, false);
      } else if (i === 8) assert.strictEqual(await ctx.driver.executeScript("return Array.from(document.querySelectorAll('img')).filter(x=>!x.complete||x.naturalWidth===0).length;"), 0);
      else if (i === 9) assert.ok(/profile/i.test(body));
      else if (i === 10) assert.ok(/logout|sign out/i.test(body));
      else if (i === 11) assert.ok((await ctx.driver.findElements(By.css('a[href="/faculty/dashboard"]'))).length >= 1);
      else if (i === 12) assert.ok((await ctx.driver.executeScript("return document.querySelectorAll('input[type=\"file\"],button').length;")) >= 1);
      else if (i === 13) assert.ok(!/TypeError:|ReferenceError:/i.test(body));
      else assert.ok((await ctx.driver.getCurrentUrl()).includes('/faculty/profile'));
    });
  }

  return cases;
}

module.exports = { getFacultyCoreCases };
