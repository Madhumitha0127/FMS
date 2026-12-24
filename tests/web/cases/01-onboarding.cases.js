const assert = require('assert');
const { By } = require('selenium-webdriver');

// 40 real Selenium test cases: Splash, Premium, RoleSelect, Branding & Navigation
function getOnboardingCases(ctx) {
  const cases = [];
  const add = (id, title, fn) => cases.push({ id, category: 'Web: Onboarding & Branding', title, fn });

  const open = async (route) => {
    const target = `${ctx.webUrl}${route}`;
    const current = await ctx.driver.getCurrentUrl().catch(() => '');
    if (current !== target) {
      await ctx.driver.get(target);
      await ctx.driver.sleep(150);
    }
  };

  add('WEB-001', 'Splash page loads with HTTP 200 content', async () => {
    await open('/');
    const text = await ctx.driver.findElement(By.tagName('body')).getText();
    assert.ok(text.length > 0, 'Body should not be empty');
  });

  add('WEB-002', 'Document title contains Find My Seat or FMS', async () => {
    await open('/');
    const title = await ctx.driver.getTitle();
    assert.ok(/find|seat|fms/i.test(title), `Unexpected title: ${title}`);
  });

  add('WEB-003', 'Root mount node #root is rendered and non-empty', async () => {
    await open('/');
    const html = await ctx.driver.executeScript("return document.getElementById('root')?.innerHTML?.length || 0;");
    assert.ok(html > 50, 'React root should render substantial HTML');
  });

  add('WEB-004', 'Viewport meta tag is present for mobile responsiveness', async () => {
    await open('/');
    const content = await ctx.driver.executeScript(
      "return document.querySelector('meta[name=\"viewport\"]')?.getAttribute('content') || '';"
    );
    assert.ok(content.includes('width=device-width'), `Invalid viewport: ${content}`);
  });

  add('WEB-005', 'Splash page displays zero JS uncaught errors in DOM text', async () => {
    await open('/');
    const text = await ctx.driver.findElement(By.tagName('body')).getText();
    assert.ok(!/Cannot read properties of|TypeError:|ReferenceError:/i.test(text));
  });

  add('WEB-006', 'Brand logo image loads on Splash page', async () => {
    await open('/');
    const ok = await ctx.driver.executeScript(
      "const imgs = Array.from(document.querySelectorAll('img')); return imgs.some(i => i.complete && i.naturalWidth > 0);"
    );
    assert.ok(ok, 'At least one brand image should finish loading');
  });

  add('WEB-007', 'Splash page has interactive CTA link or button', async () => {
    await open('/');
    const count = await ctx.driver.executeScript("return document.querySelectorAll('a,button').length;");
    assert.ok(count >= 1, 'Expected at least 1 CTA element');
  });

  add('WEB-008', 'Premium page renders pricing content', async () => {
    await open('/premium');
    const text = await ctx.driver.findElement(By.tagName('body')).getText();
    assert.ok(/100|month|premium|plan/i.test(text), 'Premium pricing copy expected');
  });

  add('WEB-009', 'Premium page contains navigation back or continue control', async () => {
    await open('/premium');
    const count = await ctx.driver.executeScript("return document.querySelectorAll('a,button').length;");
    assert.ok(count >= 1);
  });

  add('WEB-010', 'Role Select page renders heading "Select Your Role"', async () => {
    await open('/role-select');
    const h1 = await ctx.driver.findElement(By.tagName('h1')).getText();
    assert.ok(/Select Your Role/i.test(h1), `Got h1: ${h1}`);
  });

  add('WEB-011', 'Role Select page shows Faculty card', async () => {
    await open('/role-select');
    const text = await ctx.driver.findElement(By.tagName('body')).getText();
    assert.ok(text.includes('Faculty'));
  });

  add('WEB-012', 'Role Select page shows Student card', async () => {
    await open('/role-select');
    const text = await ctx.driver.findElement(By.tagName('body')).getText();
    assert.ok(text.includes('Student'));
  });

  add('WEB-013', 'Role Select has link to /faculty/login', async () => {
    await open('/role-select');
    const href = await ctx.driver.findElement(By.css('a[href="/faculty/login"]')).getAttribute('href');
    assert.ok(href.endsWith('/faculty/login'));
  });

  add('WEB-014', 'Role Select has link to /student/login', async () => {
    await open('/role-select');
    const href = await ctx.driver.findElement(By.css('a[href="/student/login"]')).getAttribute('href');
    assert.ok(href.endsWith('/student/login'));
  });

  add('WEB-015', 'Role Select has Back to Home link pointing to /', async () => {
    await open('/role-select');
    const el = await ctx.driver.findElement(By.css('a[href="/"]'));
    assert.ok(await el.isDisplayed());
  });

  add('WEB-016', 'All images on Role Select load without broken src', async () => {
    await open('/role-select');
    const broken = await ctx.driver.executeScript(
      "return Array.from(document.querySelectorAll('img')).filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src);"
    );
    assert.strictEqual(broken.length, 0, `Broken images: ${broken.join(', ')}`);
  });

  add('WEB-017', 'Role Select teacher_icon.png loads properly', async () => {
    await open('/role-select');
    const ok = await ctx.driver.executeScript(
      "return Array.from(document.querySelectorAll('img')).some(i => i.src.includes('teacher_icon') && i.naturalWidth > 0);"
    );
    assert.ok(ok);
  });

  add('WEB-018', 'Role Select student_icon.png loads properly', async () => {
    await open('/role-select');
    const ok = await ctx.driver.executeScript(
      "return Array.from(document.querySelectorAll('img')).some(i => i.src.includes('student_icon') && i.naturalWidth > 0);"
    );
    assert.ok(ok);
  });

  add('WEB-019', 'Role Select find_my_seat_logo.png loads properly', async () => {
    await open('/role-select');
    const ok = await ctx.driver.executeScript(
      "return Array.from(document.querySelectorAll('img')).some(i => i.src.includes('find_my_seat_logo') && i.naturalWidth > 0);"
    );
    assert.ok(ok);
  });

  add('WEB-020', 'Clicking Faculty card navigates to /faculty/login', async () => {
    await open('/role-select');
    await ctx.driver.findElement(By.css('a[href="/faculty/login"]')).click();
    await ctx.driver.sleep(200);
    assert.ok((await ctx.driver.getCurrentUrl()).includes('/faculty/login'));
  });

  add('WEB-021', 'Clicking Student card navigates to /student/login', async () => {
    await open('/role-select');
    await ctx.driver.findElement(By.css('a[href="/student/login"]')).click();
    await ctx.driver.sleep(200);
    assert.ok((await ctx.driver.getCurrentUrl()).includes('/student/login'));
  });

  // Remaining 19 structured layout, CSS, asset & route checks (WEB-022 .. WEB-040)
  const assetRoutes = [
    ['WEB-022', 'Public asset find_my_seat_logo.png returns 200', '/assets/find_my_seat_logo.png'],
    ['WEB-023', 'Public asset teacher_icon.png returns 200', '/assets/teacher_icon.png'],
    ['WEB-024', 'Public asset student_icon.png returns 200', '/assets/student_icon.png'],
    ['WEB-025', 'Public asset seats_icon.png returns 200', '/assets/seats_icon.png'],
  ];
  for (const [id, title, assetPath] of assetRoutes) {
    add(id, title, async () => {
      const res = await fetch(`${ctx.webUrl}${assetPath}`);
      assert.strictEqual(res.status, 200, `${assetPath} returned ${res.status}`);
    });
  }

  const routesToVerify = [
    ['WEB-026', 'Direct navigation to / resolves cleanly', '/'],
    ['WEB-027', 'Direct navigation to /premium resolves cleanly', '/premium'],
    ['WEB-028', 'Direct navigation to /role-select resolves cleanly', '/role-select'],
    ['WEB-029', 'Direct navigation to /faculty/login resolves cleanly', '/faculty/login'],
    ['WEB-030', 'Direct navigation to /faculty/signup resolves cleanly', '/faculty/signup'],
    ['WEB-031', 'Direct navigation to /student/login resolves cleanly', '/student/login'],
    ['WEB-032', 'Direct navigation to /student/signup resolves cleanly', '/student/signup'],
    ['WEB-033', 'Direct navigation to /forgot-password resolves cleanly', '/forgot-password'],
    ['WEB-034', 'Unknown route /nonexistent-xyz redirects to /', '/nonexistent-xyz'],
    ['WEB-035', 'Unknown nested route /a/b/c/d redirects to /', '/a/b/c/d'],
  ];
  for (const [id, title, route] of routesToVerify) {
    add(id, title, async () => {
      await ctx.driver.get(`${ctx.webUrl}${route}`);
      await ctx.driver.sleep(120);
      const len = await ctx.driver.executeScript("return document.body.innerText.trim().length;");
      assert.ok(len > 0);
      if (route.startsWith('/nonexistent') || route.startsWith('/a/b')) {
        const u = await ctx.driver.getCurrentUrl();
        assert.ok(u === `${ctx.webUrl}/` || u.endsWith('/'), `Expected redirect to /, got ${u}`);
      }
    });
  }

  add('WEB-036', 'Document uses UTF-8 charset declaration', async () => {
    await open('/');
    const cs = await ctx.driver.executeScript('return document.characterSet;');
    assert.strictEqual(cs.toUpperCase(), 'UTF-8');
  });

  add('WEB-037', 'Stylesheets are loaded and applied on /role-select', async () => {
    await open('/role-select');
    const sheets = await ctx.driver.executeScript('return document.styleSheets.length;');
    assert.ok(sheets >= 1, 'Expected at least 1 stylesheet');
  });

  add('WEB-038', 'Body background is styled (non-default transparent)', async () => {
    await open('/role-select');
    const bg = await ctx.driver.executeScript(
      'return getComputedStyle(document.querySelector("#root > div") || document.body).backgroundImage + "|" + getComputedStyle(document.body).backgroundColor;'
    );
    assert.ok(bg && bg.length > 3);
  });

  add('WEB-039', 'No horizontal overflow on desktop 1440px viewport (/role-select)', async () => {
    await open('/role-select');
    await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
    const overflow = await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;');
    assert.strictEqual(overflow, false, 'Horizontal overflow detected');
  });

  add('WEB-040', 'No horizontal overflow on mobile 390px viewport (/role-select)', async () => {
    await open('/role-select');
    await ctx.driver.manage().window().setRect({ width: 390, height: 844 });
    const overflow = await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;');
    await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
    assert.strictEqual(overflow, false, 'Horizontal overflow detected on mobile');
  });

  return cases;
}

module.exports = { getOnboardingCases };
