/**
 * W13 · 路由层测试：证明「URL 决定渲染哪一页」这条链路是真的通了，而不是靠手点。
 *
 * 四条用例分别对应实验一的四个检查点：
 *   首页 / 任务页 / 未知路径兜底 / 导航切换后数据还在（路由卸载页面，数据靠 localStorage 恢复）。
 */
import { beforeEach, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import { ThemeProvider } from './theme/ThemeContext';

function goto(path: string): void {
  window.history.pushState({}, '', path);
}

// 和 main.tsx 一样：ThemeProvider 在 App 外面。少了它，页面里的 useTheme 会当场抛错 ——
// 这正是「Provider 必须在路由之上」的证据，测试里也照这个顺序搭。
function renderAt(path: string): void {
  goto(path);
  render(
    <ThemeProvider>
      <App />
    </ThemeProvider>,
  );
}

function clickNav(name: string): void {
  const nav = screen.getByRole('navigation', { name: '站内导航' });
  fireEvent.click(within(nav).getByRole('link', { name }));
}

beforeEach(() => {
  cleanup();
  localStorage.clear();
});

test('路由1：访问 / 渲染首页，导航里“首页”是当前页', () => {
  renderAt('/');

  expect(screen.getByRole('heading', { level: 1, name: '王梓健' })).toBeDefined();
  expect(screen.getByRole('heading', { name: /V4\.0 正式版/ })).toBeDefined();

  const nav = screen.getByRole('navigation', { name: '站内导航' });
  const home = within(nav).getByRole('link', { name: '首页' });
  expect(home.className).toBe('app-nav-link is-active');
  expect(home.getAttribute('aria-current')).toBe('page');
});

test('路由2：访问 /todos 渲染任务页，NavLink 高亮切到“任务管理”', () => {
  renderAt('/todos');

  expect(screen.getByRole('heading', { name: '待办事项 Todo' })).toBeDefined();

  const nav = screen.getByRole('navigation', { name: '站内导航' });
  expect(within(nav).getByRole('link', { name: '任务管理' }).className).toBe('app-nav-link is-active');
  // to="/" 加了 end：在 /todos 上首页不该被判成当前页
  expect(within(nav).getByRole('link', { name: '首页' }).className).toBe('app-nav-link');
});

test('路由3：未知路径由 path="*" 接住，兜底页回显被访问的路径', () => {
  renderAt('/settings');

  expect(screen.getByRole('heading', { name: '这个路径没有对应的页面' })).toBeDefined();
  expect(screen.getByText('/settings')).toBeDefined();
});

test('路由4：/todos 加一条任务 → 去首页 → 再回 /todos，任务靠 localStorage 恢复', () => {
  renderAt('/todos');

  fireEvent.change(screen.getByLabelText('待办事项内容'), { target: { value: '跨页仍在的任务' } });
  fireEvent.click(screen.getByRole('button', { name: '添加' }));
  expect(screen.getByText('跨页仍在的任务')).toBeDefined();

  clickNav('首页');
  expect(screen.queryByText('跨页仍在的任务')).toBeNull();

  clickNav('任务管理');
  expect(screen.getByText('跨页仍在的任务')).toBeDefined();
  expect(screen.getByText('共 1 项 · 未完成 1 项')).toBeDefined();
});