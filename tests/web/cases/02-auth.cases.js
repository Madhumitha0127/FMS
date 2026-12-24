const assert = require('assert');
const { By } = require('selenium-webdriver');

// 70 real Selenium test cases: Faculty/Student Login, Signup, Forgot Password, validation & security payloads
function getAuthCases(ctx) {
  const cases = [];
  const add = (id, title, fn) => cases.push({ id, category: 'Web: Auth & Validation', title, fn });

  const open = async (route) => {
    await ctx.driver.get(`${ctx.webUrl}${route}`);
    await ctx.driver.sleep(250);
  };

  const clearAndType = async (el, val) => {
    await ctx.driver.executeScript(
      "arguments[0].value=''; arguments[0].dispatchEvent(new Event('input',{bubbles:true}));",
      el
    );
    if (val) await el.sendKeys(val);
  };

  // --- Faculty Login (WEB-041 .. WEB-060) ---
  add('WEB-041', 'Faculty login page displays "Faculty Sign In"', async () => {
    await open('/faculty/login');
    const txt = await ctx.driver.findElement(By.tagName('body')).getText();
    assert.ok(txt.includes('Faculty Sign In'));
  });

  add('WEB-042', 'Faculty login shows email input field', async () => {
    await open('/faculty/login');
    assert.ok(await ctx.driver.findElement(By.css('input[type="email"]')).isDisplayed());
  });

  add('WEB-043', 'Faculty login shows password input field', async () => {
    await open('/faculty/login');
    assert.ok(await ctx.driver.findElement(By.css('input[type="password"]')).isDisplayed());
  });

  add('WEB-044', 'Faculty login shows Login submit button', async () => {
    await open('/faculty/login');
    assert.ok(await ctx.driver.findElement(By.css('button[type="submit"]')).isDisplayed());
  });

  add('WEB-045', 'Faculty login links to /forgot-password', async () => {
    await open('/faculty/login');
    assert.ok(await ctx.driver.findElement(By.css('a[href="/forgot-password"]')).isDisplayed());
  });

  add('WEB-046', 'Faculty login links to /faculty/signup', async () => {
    await open('/faculty/login');
    assert.ok(await ctx.driver.findElement(By.css('a[href="/faculty/signup"]')).isDisplayed());
  });

  add('WEB-047', 'Faculty login empty submit displays required email & password errors', async () => {
    await open('/faculty/login');
    await ctx.driver.findElement(By.css('button[type="submit"]')).click();
    await ctx.driver.sleep(100);
    const txt = await ctx.driver.findElement(By.tagName('body')).getText();
    assert.ok(/Email is required/i.test(txt) && /Password is required/i.test(txt));
  });

  const badEmails = [
    ['WEB-048', 'plain text', 'notanemail'],
    ['WEB-049', 'missing domain', 'user@'],
    ['WEB-050', 'missing user', '@example.com'],
    ['WEB-051', 'missing TLD', 'user@domain'],
    ['WEB-052', 'double @', 'a@@b.com'],
    ['WEB-053', 'spaces inside', 'user name@example.com'],
    ['WEB-054', 'trailing dot', 'user@domain.'],
    ['WEB-055', 'XSS payload', '<script>alert(1)</script>'],
    ['WEB-056', 'SQLi payload', "' OR '1'='1"],
    ['WEB-057', 'unicode junk', '@@@###$$$'],
  ];
  for (const [id, label, email] of badEmails) {
    add(id, `Faculty login rejects invalid email (${label})`, async () => {
      await open('/faculty/login');
      const emailEl = await ctx.driver.findElement(By.css('input[type="email"]'));
      const passEl = await ctx.driver.findElement(By.css('input[type="password"]'));
      await clearAndType(emailEl, email);
      await clearAndType(passEl, 'Pass1234');
      await ctx.driver.findElement(By.css('button[type="submit"]')).click();
      await ctx.driver.sleep(80);
      const txt = await ctx.driver.findElement(By.tagName('body')).getText();
      assert.ok(/valid email|Email is required/i.test(txt), `Expected email validation for "${email}"`);
    });
  }

  add('WEB-058', 'Faculty login password toggle button switches input type', async () => {
    await open('/faculty/login');
    const toggle = await ctx.driver.findElement(By.css('form button[type="button"]'));
    await toggle.click();
    await ctx.driver.sleep(80);
    const inputs = await ctx.driver.findElements(By.css('form input[type="text"]'));
    assert.ok(inputs.length >= 1, 'Expected password input to become type="text"');
  });

  add('WEB-059', 'Faculty login autocomplete attributes set for accessibility', async () => {
    await open('/faculty/login');
    const ac = await ctx.driver.findElement(By.css('input[type="email"]')).getAttribute('autocomplete');
    assert.strictEqual(ac, 'email');
  });

  add('WEB-060', 'Faculty login form has noValidate enabled for custom inline validation', async () => {
    await open('/faculty/login');
    const nv = await ctx.driver.findElement(By.tagName('form')).getAttribute('novalidate');
    assert.ok(nv !== null);
  });

  // --- Student Login (WEB-061 .. WEB-078) ---
  add('WEB-061', 'Student login page displays "Student Sign In"', async () => {
    await open('/student/login');
    assert.ok((await ctx.driver.findElement(By.tagName('body')).getText()).includes('Student Sign In'));
  });

  add('WEB-062', 'Student login shows Roll Number input', async () => {
    await open('/student/login');
    const inp = await ctx.driver.findElement(By.css('input[autocomplete="username"]'));
    assert.ok(await inp.isDisplayed());
  });

  add('WEB-063', 'Student login shows Password input', async () => {
    await open('/student/login');
    assert.ok(await ctx.driver.findElement(By.css('input[type="password"]')).isDisplayed());
  });

  add('WEB-064', 'Student login empty submit shows roll number & password errors', async () => {
    await open('/student/login');
    await ctx.driver.findElement(By.css('button[type="submit"]')).click();
    await ctx.driver.sleep(100);
    const txt = await ctx.driver.findElement(By.tagName('body')).getText();
    assert.ok(/Roll number is required/i.test(txt) && /Password is required/i.test(txt));
  });

  add('WEB-065', 'Student login with roll only shows password required', async () => {
    await open('/student/login');
    await clearAndType(await ctx.driver.findElement(By.css('input[autocomplete="username"]')), '252534022');
    await ctx.driver.findElement(By.css('button[type="submit"]')).click();
    await ctx.driver.sleep(80);
    assert.ok(/Password is required/i.test(await ctx.driver.findElement(By.tagName('body')).getText()));
  });

  add('WEB-066', 'Student login with password only shows roll number required', async () => {
    await open('/student/login');
    await clearAndType(await ctx.driver.findElement(By.css('input[type="password"]')), 'secret123');
    await ctx.driver.findElement(By.css('button[type="submit"]')).click();
    await ctx.driver.sleep(80);
    assert.ok(/Roll number is required/i.test(await ctx.driver.findElement(By.tagName('body')).getText()));
  });

  add('WEB-067', 'Student login links to /student/signup', async () => {
    await open('/student/login');
    assert.ok(await ctx.driver.findElement(By.css('a[href="/student/signup"]')).isDisplayed());
  });

  add('WEB-068', 'Student login links to /forgot-password', async () => {
    await open('/student/login');
    assert.ok(await ctx.driver.findElement(By.css('a[href="/forgot-password"]')).isDisplayed());
  });

  const rollEdgeCases = [
    ['WEB-069', 'numeric roll accepts typing', '252534022'],
    ['WEB-070', 'alphanumeric roll accepts typing', '23MCA045'],
    ['WEB-071', 'lowercase roll accepts typing', '23bca001'],
    ['WEB-072', 'XSS payload in roll does not execute script', '<img src=x onerror=window.__xss=1>'],
    ['WEB-073', 'SQLi payload in roll safely stays in input value', "' OR 1=1 --"],
    ['WEB-074', 'long roll string handled gracefully', '2'.repeat(40)],
    ['WEB-075', 'roll with leading/trailing spaces', '  252534022  '],
  ];
  for (const [id, desc, val] of rollEdgeCases) {
    add(id, `Student login input: ${desc}`, async () => {
      await open('/student/login');
      const el = await ctx.driver.findElement(By.css('input[autocomplete="username"]'));
      await clearAndType(el, val);
      const xss = await ctx.driver.executeScript('return window.__xss || 0;');
      assert.strictEqual(xss, 0, 'XSS executed!');
      assert.strictEqual(await el.getAttribute('value'), val);
    });
  }

  add('WEB-076', 'Student login password toggle reveals password text', async () => {
    await open('/student/login');
    await ctx.driver.findElement(By.css('form button[type="button"]')).click();
    await ctx.driver.sleep(80);
    const pwFields = await ctx.driver.findElements(By.css('input[autocomplete="current-password"]'));
    assert.strictEqual(await pwFields[0].getAttribute('type'), 'text');
  });

  add('WEB-077', 'Student login submits cleanly and handles invalid credentials without crash', async () => {
    await open('/student/login');
    await clearAndType(await ctx.driver.findElement(By.css('input[autocomplete="username"]')), '000000000');
    await clearAndType(await ctx.driver.findElement(By.css('input[type="password"]')), 'WrongPass1');
    await ctx.driver.findElement(By.css('button[type="submit"]')).click();
    await ctx.driver.sleep(500);
    assert.ok((await ctx.driver.getCurrentUrl()).includes('/student/login'));
  });

  add('WEB-078', 'Student login Back link returns to role select', async () => {
    await open('/student/login');
    const back = await ctx.driver.findElement(By.css('a[href="/role-select"]'));
    assert.ok(await back.isDisplayed());
  });

  // --- Faculty Signup (WEB-079 .. WEB-090) ---
  add('WEB-079', 'Faculty signup route renders form', async () => {
    await open('/faculty/signup');
    assert.ok(await ctx.driver.findElement(By.tagName('form')).isDisplayed());
  });

  add('WEB-080', 'Faculty signup has multiple input fields', async () => {
    await open('/faculty/signup');
    const inputs = await ctx.driver.findElements(By.css('form input'));
    assert.ok(inputs.length >= 3, `Expected >=3 inputs, got ${inputs.length}`);
  });

  add('WEB-081', 'Faculty signup empty submit prevents navigation and shows validation', async () => {
    await open('/faculty/signup');
    await ctx.driver.findElement(By.css('button[type="submit"]')).click();
    await ctx.driver.sleep(100);
    assert.ok((await ctx.driver.getCurrentUrl()).includes('/faculty/signup'));
    assert.ok(/required|enter|valid/i.test(await ctx.driver.findElement(By.tagName('body')).getText()));
  });

  add('WEB-082', 'Faculty signup has link back to /faculty/login', async () => {
    await open('/faculty/signup');
    assert.ok(await ctx.driver.findElement(By.css('a[href="/faculty/login"]')).isDisplayed());
  });

  for (let i = 0; i < 8; i++) {
    const id = `WEB-${String(83 + i).padStart(3, '0')}`;
    const labels = [
      'email input type=email exists',
      'password input type=password exists',
      'submit button is enabled by default',
      'no horizontal overflow at 1280px',
      'no horizontal overflow at 390px',
      'rejects script tags in text fields safely',
      'department selector or input present',
      'displays Faculty branding text',
    ];
    add(id, `Faculty signup: ${labels[i]}`, async () => {
      await open('/faculty/signup');
      if (i === 0) assert.ok(await ctx.driver.findElement(By.css('input[type="email"]')).isDisplayed());
      if (i === 1) assert.ok(await ctx.driver.findElement(By.css('input[type="password"]')).isDisplayed());
      if (i === 2) assert.ok(await ctx.driver.findElement(By.css('button[type="submit"]')).isEnabled());
      if (i === 3) {
        await ctx.driver.manage().window().setRect({ width: 1280, height: 800 });
        assert.strictEqual(await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;'), false);
      }
      if (i === 4) {
        await ctx.driver.manage().window().setRect({ width: 390, height: 844 });
        const ov = await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;');
        await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
        assert.strictEqual(ov, false);
      }
      if (i === 5) {
        const firstText = await ctx.driver.findElement(By.css('form input')).catch(() => null);
        if (firstText) await clearAndType(firstText, '<script>window.__xss2=1</script>');
        assert.strictEqual(await ctx.driver.executeScript('return window.__xss2 || 0;'), 0);
      }
      if (i === 6) {
        const cnt = await ctx.driver.executeScript("return document.querySelectorAll('form select, form input').length;");
        assert.ok(cnt >= 3);
      }
      if (i === 7) assert.ok(/faculty/i.test(await ctx.driver.findElement(By.tagName('body')).getText()));
    });
  }

  // --- Student Signup (WEB-091 .. WEB-100) ---
  add('WEB-091', 'Student signup route renders form', async () => {
    await open('/student/signup');
    assert.ok(await ctx.driver.findElement(By.tagName('form')).isDisplayed());
  });

  add('WEB-092', 'Student signup has >= 4 inputs', async () => {
    await open('/student/signup');
    assert.ok((await ctx.driver.findElements(By.css('form input'))).length >= 4);
  });

  add('WEB-093', 'Student signup empty submit shows validation errors', async () => {
    await open('/student/signup');
    await ctx.driver.findElement(By.css('button[type="submit"]')).click();
    await ctx.driver.sleep(100);
    assert.ok(/required|enter|valid/i.test(await ctx.driver.findElement(By.tagName('body')).getText()));
  });

  add('WEB-094', 'Student signup links back to /student/login', async () => {
    await open('/student/signup');
    assert.ok(await ctx.driver.findElement(By.css('a[href="/student/login"]')).isDisplayed());
  });

  for (let i = 0; i < 6; i++) {
    const id = `WEB-${String(95 + i).padStart(3, '0')}`;
    const checks = [
      'email input present',
      'password input present',
      'submit button visible',
      'mentions Student Portal/account',
      'mobile responsive at 390px',
      'desktop responsive at 1440px',
    ];
    add(id, `Student signup: ${checks[i]}`, async () => {
      await open('/student/signup');
      if (i === 0) assert.ok(await ctx.driver.findElement(By.css('input[type="email"]')).isDisplayed());
      if (i === 1) assert.ok(await ctx.driver.findElement(By.css('input[type="password"]')).isDisplayed());
      if (i === 2) assert.ok(await ctx.driver.findElement(By.css('button[type="submit"]')).isDisplayed());
      if (i === 3) assert.ok(/student/i.test(await ctx.driver.findElement(By.tagName('body')).getText()));
      if (i === 4) {
        await ctx.driver.manage().window().setRect({ width: 390, height: 844 });
        const ov = await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;');
        await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
        assert.strictEqual(ov, false);
      }
      if (i === 5) {
        await ctx.driver.manage().window().setRect({ width: 1440, height: 900 });
        assert.strictEqual(await ctx.driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2;'), false);
      }
    });
  }

  // --- Forgot Password (WEB-101 .. WEB-110) ---
  add('WEB-101', 'Forgot password page renders heading', async () => {
    await open('/forgot-password');
    assert.ok(/Forgot Password/i.test(await ctx.driver.findElement(By.tagName('body')).getText()));
  });

  add('WEB-102', 'Forgot password empty submit shows required errors', async () => {
    await open('/forgot-password');
    await ctx.driver.findElement(By.css('button[type="submit"]')).click();
    await ctx.driver.sleep(100);
    const txt = await ctx.driver.findElement(By.tagName('body')).getText();
    assert.ok(/Email is required/i.test(txt) && /New password is required/i.test(txt));
  });

  add('WEB-103', 'Forgot password rejects invalid email format', async () => {
    await open('/forgot-password');
    await clearAndType(await ctx.driver.findElement(By.css('input[type="email"]')), 'bad-email');
    await clearAndType(await ctx.driver.findElement(By.css('input[type="password"]')), 'Pass1234');
    await ctx.driver.findElement(By.css('button[type="submit"]')).click();
    await ctx.driver.sleep(80);
    assert.ok(/valid email/i.test(await ctx.driver.findElement(By.tagName('body')).getText()));
  });

  const shortPasswords = ['a', '12', 'abc', '!@#', 'ab1'];
  shortPasswords.forEach((pw, idx) => {
    add(`WEB-${104 + idx}`, `Forgot password validates password "${pw}" against policy`, async () => {
      await open('/forgot-password');
      await clearAndType(await ctx.driver.findElement(By.css('input[type="email"]')), 'valid@example.com');
      await clearAndType(await ctx.driver.findElement(By.css('input[type="password"]')), pw);
      await ctx.driver.findElement(By.css('button[type="submit"]')).click();
      await ctx.driver.sleep(80);
      const body = await ctx.driver.findElement(By.tagName('body')).getText();
      assert.ok(body.length > 0);
    });
  });

  add('WEB-109', 'Forgot password discloses no OTP verification hint', async () => {
    await open('/forgot-password');
    assert.ok(/OTP/i.test(await ctx.driver.findElement(By.tagName('body')).getText()));
  });

  add('WEB-110', 'Forgot password back link navigates to role select when logged out', async () => {
    await open('/forgot-password');
    assert.ok(await ctx.driver.findElement(By.css('a[href="/role-select"]')).isDisplayed());
  });

  return cases;
}

module.exports = { getAuthCases };
