import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import ElementPlus from 'element-plus';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import RoleListView from '../views/RoleListView.vue';

/**
 * 角色编辑抽屉里的权限树：连着勾几个都要留住，勾完所在分组不收起，保存的就是界面上勾着的。
 * 后半是谁能改什么：内置角色只能改描述，没有写权限的人只能看。
 */

const CATALOG = [
  'platform.read',
  'platform.staff.read',
  'platform.staff.write',
  'billing.bill.read',
  'billing.voucher.write',
].map((code) => ({ code, description: null }));

/** legacy.thing.read 不在目录里：历史码也得留着。 */
const ROLE = {
  id: '7',
  name: 'ops',
  description: '',
  isSystem: false,
  permissionCodes: ['platform.read', 'billing.bill.read', 'legacy.thing.read'],
  permissionCount: 3,
  memberCount: 0,
  createdAtUtc: '2026-12-01T00:00:00Z',
};

const port = vi.hoisted(() => ({
  listPermissionCatalog: vi.fn(),
  listRoles: vi.fn(),
  getRole: vi.fn(),
  updateRole: vi.fn(),
}));

vi.mock('../services', () => ({ getStaffPort: () => port }));
const granted = vi.hoisted(() => new Set<string>());

vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({
    hasPermission: (...codes: string[]) => codes.some((c) => granted.has(c)),
  }),
}));

let wrapper: VueWrapper;

async function settle(): Promise<void> {
  await flushPromises();
  await flushPromises();
}

const buttons = (): string[] =>
  [...document.body.querySelectorAll('button')].map((b) => b.textContent?.trim() ?? '');

function button(text: string): HTMLButtonElement {
  const hit = [...document.body.querySelectorAll('button')].find((b) => b.textContent?.trim() === text);
  if (!hit) throw new Error(`no button ${text}`);
  return hit;
}

const drawerTitle = (): string => document.body.querySelector('.el-drawer__title')?.textContent?.trim() ?? '';
const nameInput = (): HTMLInputElement =>
  document.body.querySelector<HTMLInputElement>('.el-drawer .el-form-item:first-child input')!;
const descInput = (): HTMLTextAreaElement => document.body.querySelector<HTMLTextAreaElement>('.el-drawer textarea')!;
const box = (key: string): HTMLInputElement => node(key).querySelector<HTMLInputElement>('input[type="checkbox"]')!;

function node(key: string): HTMLElement {
  const hit = document.body.querySelector<HTMLElement>(`.el-tree-node[data-key="${key}"]`);
  if (!hit) throw new Error(`no node ${key}`);
  return hit;
}

const expanded = (key: string): boolean => node(key).classList.contains('is-expanded');
const checked = (key: string): boolean => node(key).querySelector<HTMLInputElement>('input[type="checkbox"]')!.checked;

async function expand(key: string): Promise<void> {
  node(key).querySelector<HTMLElement>('.el-tree-node__content')!.click();
  await settle();
}

async function toggle(code: string): Promise<void> {
  node(code).querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
  await settle();
}

async function openEdit(label = '编辑'): Promise<void> {
  wrapper = mount(RoleListView, { global: { plugins: [ElementPlus] }, attachTo: document.body });
  await settle();
  button(label).click();
  await settle();
}

async function savedCodes(): Promise<string[]> {
  button('保存').click();
  await settle();
  const [, payload] = port.updateRole.mock.calls[0] as [string, { permissionCodes: string[] }];
  return [...payload.permissionCodes].sort();
}

beforeEach(() => {
  vi.clearAllMocks();
  granted.clear();
  granted.add('platform.role.write');
  port.listPermissionCatalog.mockResolvedValue({ success: true, data: CATALOG });
  port.listRoles.mockResolvedValue({ success: true, data: { items: [ROLE], total: 1 } });
  port.getRole.mockResolvedValue({ success: true, data: ROLE });
  port.updateRole.mockResolvedValue({ success: true, data: ROLE });
});

afterEach(() => {
  wrapper?.unmount();
  document.body.innerHTML = '';
});

describe('role permission tree', () => {
  it('keeps every box ticked one after another, and saves all of them', async () => {
    await openEdit();
    await expand('resource:platform.staff');
    await expand('resource:billing.voucher');

    await toggle('platform.staff.read');
    expect(checked('platform.staff.read')).toBe(true);
    expect(expanded('resource:platform.staff')).toBe(true);

    await toggle('billing.voucher.write');
    expect(checked('platform.staff.read')).toBe(true);
    expect(checked('billing.voucher.write')).toBe(true);

    expect(await savedCodes()).toEqual([
      'billing.bill.read',
      'billing.voucher.write',
      'legacy.thing.read',
      'platform.read',
      'platform.staff.read',
    ]);
  });

  it('keeps boxes unticked, a code outside the catalog included', async () => {
    await openEdit();
    await expand('resource:legacy.thing');

    await toggle('platform.read');
    await toggle('legacy.thing.read');
    expect(checked('platform.read')).toBe(false);
    expect(checked('legacy.thing.read')).toBe(false);

    expect(await savedCodes()).toEqual(['billing.bill.read']);
  });

  it('keeps the edits when the catalog arrives after the drawer is open', async () => {
    let arrive!: (v: unknown) => void;
    port.listPermissionCatalog.mockReturnValue(new Promise((resolve) => { arrive = resolve; }));
    await openEdit();
    await toggle('platform.read');

    arrive({ success: true, data: CATALOG });
    await settle();

    expect(checked('platform.read')).toBe(false);
    expect(await savedCodes()).toEqual(['billing.bill.read', 'legacy.thing.read']);
  });
});

describe('who can change what', () => {
  it('a built-in role keeps its name and permissions, and its description can be saved', async () => {
    const builtIn = { ...ROLE, name: 'ReadOnly', isSystem: true, description: 'old' };
    port.listRoles.mockResolvedValue({ success: true, data: { items: [builtIn], total: 1 } });
    port.getRole.mockResolvedValue({ success: true, data: builtIn });
    await openEdit();

    expect(drawerTitle()).toBe('编辑角色');
    expect(nameInput().disabled).toBe(true);
    expect(box('platform.read').disabled).toBe(true);
    expect(buttons()).not.toContain('全选');

    descInput().value = 'new';
    descInput().dispatchEvent(new Event('input'));
    await settle();
    button('保存').click();
    await settle();

    expect(port.updateRole).toHaveBeenCalledWith('7', {
      name: 'ReadOnly',
      description: 'new',
      permissionCodes: ROLE.permissionCodes,
    });
  });

  it('without the write permission the drawer only shows the role', async () => {
    granted.clear();
    await openEdit('查看');

    expect(drawerTitle()).toBe('查看角色');
    expect(nameInput().disabled).toBe(true);
    expect(descInput().disabled).toBe(true);
    expect(box('platform.read').disabled).toBe(true);
    expect(buttons()).toContain('关闭');
    expect(buttons()).not.toContain('保存');
    expect(buttons()).not.toContain('全选');
    expect(buttons()).not.toContain('新建角色');
  });

  it('only the row being opened shows as loading', async () => {
    const other = { ...ROLE, id: '8', name: 'audit' };
    port.listRoles.mockResolvedValue({ success: true, data: { items: [ROLE, other], total: 2 } });
    port.getRole.mockReturnValue(new Promise(() => {}));
    wrapper = mount(RoleListView, { global: { plugins: [ElementPlus] }, attachTo: document.body });
    await settle();

    const edits = [...document.body.querySelectorAll('button')].filter((b) => b.textContent?.trim() === '编辑');
    edits[0]!.click();
    await settle();

    expect(edits.map((b) => b.classList.contains('is-loading'))).toEqual([true, false]);
  });
});
