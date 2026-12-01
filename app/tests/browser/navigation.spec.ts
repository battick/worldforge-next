import { test, expect } from '@playwright/test';

test('the production root is the Mage Tower with an empty business database', async ({ page, request }) => {
  const database = await request.get('/api/core/snapshot');
  expect(database.ok()).toBe(true);
  const { state, history } = await database.json();
  expect(state).toMatchObject({ revision: 0, worlds: [], objects: [], resources: [] });
  expect(history).toEqual([]);

  const failures: string[] = [];
  page.on('pageerror', error => failures.push(error.message));
  await page.route('**/api/**', route => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '法师塔', exact: true })).toBeVisible();
  await expect(page.getByText('工作台概览 · 示例世界')).toBeVisible();
  await expect(page.getByRole('link', { name: '创作纸演示', exact: true })).toHaveCount(0);
  const nav = page.getByRole('navigation', { name: '工作台导航' });
  const directory = page.getByRole('complementary', { name: '功能目录' });
  await nav.getByRole('link', { name: '世界', exact: true }).click();
  await expect(page.getByRole('heading', { name: '世界总览' })).toBeVisible();
  await expect(directory).toHaveCount(0);
  await nav.getByRole('link', { name: 'Wiki', exact: true }).click();
  await expect(directory.getByText('Wiki 目录')).toBeVisible();
  await nav.getByRole('button', { name: '收起世界功能', exact: true }).click();
  await nav.getByRole('link', { name: '空间', exact: true }).click();
  await expect(page.getByRole('heading', { name: '空间总览' })).toBeVisible();
  await expect(directory).toHaveCount(0);
  await nav.getByRole('link', { name: '资料', exact: true }).click();
  await expect(directory.getByText('资料目录')).toBeVisible();
  await expect(nav.getByRole('button', { name: '展开世界功能', exact: true })).toBeVisible();
  await expect(nav.getByRole('button', { name: '收起空间功能', exact: true })).toBeVisible();
  expect(failures).toEqual([]);
});

test('a saved draft survives reload, creates its own world and leaves the sample available', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '选择世界 · 法师塔' }).click();
  await page.getByRole('menuitem', { name: '创建世界' }).click();
  await page.getByRole('textbox', { name: '世界名称' }).fill('群岛来信');
  await page.getByRole('textbox', { name: '灵感描述' }).fill('追踪潮差与老渡口。');
  await page.getByRole('button', { name: '保存草案' }).click();
  await expect(page.getByRole('status')).toContainText('草案已保存');
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: /群岛来信/ }).click();
  await expect(page.getByRole('heading', { name: '草案', exact: true })).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: /群岛来信/ }).click();
  await expect(page.getByRole('textbox', { name: '灵感描述' })).toHaveValue('追踪潮差与老渡口。');
  await page.getByRole('button', { name: '创建世界', exact: true }).click();
  await expect(page.getByRole('heading', { name: '群岛来信', exact: true })).toBeVisible();
  await expect(page.getByText('工作台概览 · 本标签页')).toBeVisible();
  await page.getByRole('navigation', { name: '工作台导航' }).getByRole('link', { name: '世界', exact: true }).click();
  await expect(page.getByRole('heading', { name: '世界总览' })).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: /Wiki/ }).click();
  await expect(page.getByText('这个世界还没有 Wiki 条目。')).toBeVisible();
  await page.getByRole('navigation', { name: '工作台导航' }).getByRole('link', { name: '任务', exact: true }).click();
  await expect(page.getByText('暂无任务。')).toBeVisible();
  await page.getByRole('navigation', { name: '工作台导航' }).getByRole('link', { name: '空间', exact: true }).click();
  await page.getByRole('link', { name: '查看检查' }).click();
  await expect(page.getByText('暂无检查结果。')).toBeVisible();
  await page.getByRole('button', { name: '选择世界 · 群岛来信' }).click();
  await page.getByRole('menuitem', { name: '法师塔' }).click();
  await expect(page.getByRole('heading', { name: '法师塔', exact: true })).toBeVisible();
});

test('search opens Wiki and files, and the edit log survives reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '搜索', exact: true }).click();
  const search = page.getByRole('textbox', { name: '搜索条目和资料' });
  await search.fill('星钟室');
  await page.getByRole('dialog').getByRole('button', { name: /星钟室/ }).click();
  await expect(page.getByRole('heading', { name: '星钟室', exact: true })).toBeVisible();
  await page.getByRole('tab', { name: '字段', exact: true }).click();
  await expect(page.getByText('法师塔上层', { exact: true }).last()).toBeVisible();
  await page.getByRole('tab', { name: '关系', exact: true }).click();
  await expect(page.getByRole('main').getByRole('link', { name: '露台温室', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '编辑', exact: true }).click();
  await page.getByRole('textbox', { name: '正文' }).fill('新规则，记录读数与当日天气。');
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('已保存到此标签页');
  await page.reload();
  await expect(page.getByText('新规则，记录读数与当日天气。')).toBeVisible();
  const nav = page.getByRole('navigation', { name: '工作台导航' });
  await nav.getByRole('link', { name: '修改历史' }).click();
  await page.getByRole('button', { name: '查看变更' }).click();
  await expect(page.getByText('新规则，记录读数与当日天气。')).toBeVisible();
  await page.getByRole('button', { name: '搜索', exact: true }).click();
  await search.fill('值夜手记');
  await search.press('Enter');
  await expect(page.getByRole('heading', { name: /值夜手记/ })).toBeVisible();
});

test('sample tasks link to sources, timeline stays pending, and settings show save feedback', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: '工作台导航' });
  await nav.getByRole('link', { name: '任务', exact: true }).click();
  await expect(page.getByText('示例检查任务 · 发现 1 处待补充')).toBeVisible();
  await page.getByRole('link', { name: '查看检查结果' }).click();
  await expect(page.getByText('示例结果', { exact: true })).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: '值夜手记' }).click();
  await expect(page.getByRole('heading', { name: /值夜手记/ })).toBeVisible();
  await nav.getByRole('link', { name: '时间线' }).click();
  await expect(page.getByText('时间线待接入。')).toBeVisible();
  await page.getByRole('complementary', { name: '左侧导航' }).getByRole('link', { name: '设置', exact: true }).click();
  await expect(page.getByRole('heading', { name: '协作设置' })).toBeVisible();
  await page.getByRole('combobox', { name: '操作权限' }).click();
  await page.getByRole('option', { name: '只读' }).click();
  await page.getByRole('button', { name: '保存设置' }).click();
  await expect(page.getByRole('status')).toContainText('演示设置已保存');
});

test('workspace tabs support mouse and keyboard reordering, close and history', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: '工作台导航' });
  await nav.getByRole('link', { name: '世界', exact: true }).click();
  await expect(page.getByRole('heading', { name: '世界总览' })).toBeVisible();
  await nav.getByRole('link', { name: '空间', exact: true }).click();
  await expect(page.getByRole('heading', { name: '空间总览' })).toBeVisible();
  const tabs = page.getByRole('tablist', { name: '打开的工作页签' });
  const names = tabs.getByRole('tab');
  await expect(names).toHaveText(['主页', '世界', '空间']);
  const source = await tabs.getByRole('tab', { name: '空间' }).boundingBox();
  const target = await tabs.getByRole('tab', { name: '主页' }).boundingBox();
  if (!source || !target) throw new Error('Workspace tabs are not visible');
  await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x + 5, target.y + target.height / 2, { steps: 10 });
  await expect(tabs.locator('[data-drop="before"]')).toHaveCount(1);
  await page.mouse.up();
  await expect(names).toHaveText(['空间', '主页', '世界']);
  const active = tabs.getByRole('tab', { name: '空间', selected: true });
  await active.press('Alt+Shift+ArrowRight');
  await expect(names).toHaveText(['主页', '空间', '世界']);
  await expect(active).toBeFocused();
  await page.goBack();
  await expect(page.getByRole('heading', { name: '世界总览' })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { name: '空间总览' })).toBeVisible();
  await tabs.getByRole('button', { name: '关闭页签 空间' }).click();
  await expect(names).toHaveText(['主页', '世界']);
  await expect(page.getByRole('heading', { name: '法师塔', exact: true })).toBeVisible();
});

test('a selected source stays quoted through assistant preview, floating and closing', async ({ page }) => {
  await page.goto('/#space/night');
  const source = page.getByRole('article').getByText(/铜环停转或读数异常时/).first();
  const selected = await source.evaluate(element => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    return selection?.toString();
  });
  expect(selected).toBeTruthy();
  await source.click({ button: 'right' });
  await page.getByRole('menuitem', { name: '向 AI 提问' }).click();
  const panel = page.getByRole('complementary', { name: 'AI 协作' });
  const composer = page.getByRole('textbox', { name: '向 AI 提问' });
  const quote = page.getByRole('list', { name: '已引用的资料' });
  await expect(panel).toBeVisible();
  await expect(quote).toContainText(selected!.trim());
  await expect(page.getByRole('button', { name: '发送（模型未连接）' })).toBeDisabled();
  await composer.fill('还需要核对下一班的记录。');
  await panel.getByRole('button', { name: '查看预览' }).click();
  await expect(page.getByRole('dialog', { name: '星钟室 · 报时与校准' })).toBeVisible();
  await page.getByRole('button', { name: '关闭预览' }).click();
  await panel.getByRole('button', { name: '浮动 AI 面板' }).click();
  const title = panel.getByRole('heading', { name: 'AI 协作' });
  const before = await title.boundingBox();
  if (!before) throw new Error('Floating assistant has no title');
  await page.mouse.move(before.x + 8, before.y + before.height / 2);
  await page.mouse.down();
  await page.mouse.move(before.x - 70, before.y + 40, { steps: 8 });
  await page.mouse.up();
  await expect.poll(async () => (await title.boundingBox())?.x).toBeLessThan(before.x);
  await panel.getByRole('button', { name: '停靠 AI 面板' }).click();
  await expect(composer).toHaveValue('还需要核对下一班的记录。');
  await expect(quote).toContainText(selected!.trim());
  await panel.getByRole('button', { name: '收起 AI' }).click();
  const opener = page.getByRole('button', { name: 'AI', exact: true });
  await expect(opener).toBeFocused();
  await opener.click();
  await expect(composer).toHaveValue('还需要核对下一班的记录。');
  await page.getByRole('button', { name: /移除.*的引用/ }).click();
  await expect(quote).toHaveCount(0);
});

test('960, 390 and 320px layouts keep the drawers reachable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [960, 390, 320]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/#wiki/clock');
    const article = page.getByRole('heading', { name: '星钟室', exact: true });
    await expect(article).toBeVisible();
    const headingMotion = await article.evaluate(element => getComputedStyle(element.parentElement!).animationName);
    expect(headingMotion).toBe('none');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width < 840) {
      await page.getByRole('button', { name: '展开导航' }).click();
      await expect(page.getByRole('dialog', { name: '工作台导航' })).toBeVisible();
      await page.keyboard.press('Escape');
    } else {
      await page.getByRole('button', { name: 'AI', exact: true }).click();
    }
    await page.getByRole('button', { name: '打开Wiki 目录' }).click();
    const directory = page.getByRole('dialog', { name: 'Wiki 目录' });
    await expect(directory).toBeVisible();
    await directory.getByRole('link', { name: '露台温室' }).click();
    await expect(directory).toHaveCount(0);
    await expect(page.getByRole('heading', { name: '露台温室', exact: true })).toBeVisible();
    if (width === 960) await page.getByRole('button', { name: '收起 AI' }).click();
  }
});

test('a build update offers a refresh and protects an unsaved Wiki draft', async ({ page, request }) => {
  const version = await request.get('/web-version.json');
  expect(version.ok()).toBe(true);
  expect((await version.json()).buildId).toMatch(/^[0-9a-f-]{36}$/);
  expect(version.headers()['cache-control']).toContain('no-cache');

  const firstCheck = page.waitForResponse('**/web-version.json');
  await page.goto('/#wiki/clock');
  await firstCheck;
  await page.getByRole('button', { name: '编辑', exact: true }).click();
  const draft = page.getByRole('textbox', { name: '正文' });
  await draft.fill('尚未保存，需要保留。');
  await page.route('**/web-version.json', route => route.fulfill({ json: { buildId: '00000000-0000-4000-8000-000000000099' } }));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  const refresh = page.getByRole('button', { name: '刷新使用新版' });
  await expect(refresh).toBeVisible();
  page.once('dialog', dialog => dialog.dismiss());
  await refresh.click();
  await expect(draft).toHaveValue('尚未保存，需要保留。');
});

test('denied session storage keeps world and Wiki drafts on screen', async ({ page }) => {
  await page.addInitScript(() => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      if (key.startsWith('mage-tower-workbench.')) throw new DOMException('Test storage limit', 'QuotaExceededError');
      setItem.call(this, key, value);
    };
  });
  await page.goto('/#create/draft');
  const name = page.getByRole('textbox', { name: '世界名称' });
  await name.fill('等待保存的世界');
  await page.getByRole('button', { name: '保存草案' }).click();
  await expect(page.getByRole('status')).toContainText('无法保存草案');
  await expect(name).toHaveValue('等待保存的世界');
  await page.getByRole('button', { name: '创建世界', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('无法保存新世界');
  await expect(name).toHaveValue('等待保存的世界');
  await page.evaluate(() => { location.hash = '#wiki/clock'; });
  await page.getByRole('button', { name: '编辑', exact: true }).click();
  const body = page.getByRole('textbox', { name: '正文' });
  await body.fill('尚未保存，仍保留在编辑器。');
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('无法保存正文');
  await expect(body).toHaveValue('尚未保存，仍保留在编辑器。');
});

test('touch reorders tabs and a floating assistant stays within a 320px workspace', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 850 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  try {
    const page = await context.newPage();
    await page.goto('/');
    await page.getByRole('button', { name: '展开导航' }).tap();
    await page.getByRole('dialog', { name: '工作台导航' }).getByRole('link', { name: '世界', exact: true }).tap();
    await expect(page.getByRole('heading', { name: '世界总览' })).toBeVisible();
    const tabs = page.getByRole('tablist', { name: '打开的工作页签' });
    const source = await tabs.getByRole('tab', { name: '世界' }).locator('.tab-icon').boundingBox();
    const target = await tabs.getByRole('tab', { name: '主页' }).boundingBox();
    if (!source || !target) throw new Error('Touch drag targets are not visible');
    const touch = await context.newCDPSession(page);
    const start = { x: source.x + source.width / 2, y: source.y + source.height / 2 };
    const end = { x: target.x + 5, y: target.y + target.height / 2 };
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [end] });
    await expect(tabs.locator('[data-drop="before"]')).toHaveCount(1);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(tabs.getByRole('tab')).toHaveText(['世界', '主页']);
    await expect(tabs.getByRole('tab', { name: '世界', selected: true })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('heading', { name: '世界总览' })).toBeVisible();
    await page.getByRole('button', { name: 'AI', exact: true }).click();
    await page.getByRole('button', { name: '浮动 AI 面板' }).click();
    await page.setViewportSize({ width: 320, height: 720 });
    const panel = page.getByRole('complementary', { name: 'AI 协作' });
    await expect.poll(async () => {
      const frame = await page.locator('.workbench-grid').boundingBox();
      const floating = await panel.boundingBox();
      return !!frame && !!floating && floating.x >= frame.x - 1 && floating.y >= frame.y - 1 &&
        floating.x + floating.width <= frame.x + frame.width + 1 &&
        floating.y + floating.height <= frame.y + frame.height + 1;
    }).toBe(true);
    await expect(page.getByRole('heading', { name: '世界总览' })).toBeVisible();
    await panel.getByRole('button', { name: '收起 AI' }).click();
    await expect(page.getByRole('button', { name: 'AI', exact: true })).toBeFocused();
  } finally {
    await context.close();
  }
});
