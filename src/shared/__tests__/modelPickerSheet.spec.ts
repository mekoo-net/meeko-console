import { DOMWrapper, flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import ElementPlus from 'element-plus';
import { afterEach, describe, expect, it } from 'vitest';

import ModelPickerSheet from '../ui/ModelPickerSheet.vue';
import type { ModelPickerGroup } from '../ui/modelPicker';

/** 各业务共用的选模型面板：左栏分组、右栏模型，「确定」才把选的交出去。 */
const groups: ModelPickerGroup[] = [
  {
    id: 'compat',
    label: 'compat',
    items: [{ id: 'compat/gemini-3-pro', name: 'gemini-3-pro' }],
  },
  {
    id: 'kiro',
    label: 'kiro',
    items: [
      { id: 'kiro/claude-opus-5', name: 'claude-opus-5' },
      { id: 'kiro/text-embedding', name: 'text-embedding', unfit: '向量模型' },
    ],
  },
];

let wrapper: VueWrapper;

async function open(value: string | null): Promise<void> {
  wrapper = mount(ModelPickerSheet, {
    props: { modelValue: true, groups, value, groupTitle: '渠道', noneLabel: '自动' },
    global: { plugins: [ElementPlus] },
    attachTo: document.body,
  });
  await flushPromises();
}

// 面板挂在 body 上，不在组件自己的节点里。
const body = () => new DOMWrapper(document.body);
const groupNames = () => body().findAll('.mp__group-name').map((n) => n.text());
const modelNames = () => body().findAll('.mp__model-name').map((n) => n.text());
const model = (name: string) => body().findAll('.mp__model').find((m) => m.text().includes(name))!;
const button = (text: string) => body().findAll('.mp__foot-actions button').find((b) => b.text() === text)!;

afterEach(() => {
  wrapper.unmount();
  document.body.innerHTML = '';
});

describe('ModelPickerSheet', () => {
  it('opens on the group that holds the current value', async () => {
    await open('kiro/claude-opus-5');

    expect(groupNames()).toEqual(['compat', 'kiro']);
    expect(body().find('.mp__group--active').text()).toContain('kiro');
    expect(modelNames()).toEqual(['claude-opus-5', 'text-embedding']);
    expect(body().find('.mp__current').text()).toContain('claude-opus-5');
  });

  it('search matches the group or the model name', async () => {
    await open(null);
    const search = body().find('.mp__search input');

    await search.setValue('KIRO');
    expect(groupNames()).toEqual(['kiro']);
    expect(modelNames()).toEqual(['claude-opus-5', 'text-embedding']);

    await search.setValue('gemini');
    expect(groupNames()).toEqual(['compat']);
    expect(modelNames()).toEqual(['gemini-3-pro']);

    await search.setValue('nothing-like-this');
    expect(body().find('.mp__empty').text()).toBe('没有匹配的渠道或模型');
  });

  it('hands the pick over only on confirm', async () => {
    await open('kiro/claude-opus-5');

    await body().findAll('.mp__group')[0]!.trigger('click');
    await model('gemini-3-pro').trigger('click');
    expect(wrapper.emitted('confirm')).toBeUndefined();

    await button('确定').trigger('click');
    expect(wrapper.emitted('confirm')).toEqual([['compat/gemini-3-pro']]);
  });

  it('cancel changes nothing, and a model that does not fit cannot be picked', async () => {
    await open('kiro/claude-opus-5');

    expect(model('text-embedding').attributes('disabled')).toBeDefined();
    await model('text-embedding').trigger('click');
    expect(body().find('.mp__current').text()).toContain('claude-opus-5');

    await button('取消').trigger('click');
    expect(wrapper.emitted('confirm')).toBeUndefined();
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]]);
  });

  it('picking none hands over null', async () => {
    await open('kiro/claude-opus-5');

    await body().find('.mp__none').trigger('click');
    await button('确定').trigger('click');

    expect(wrapper.emitted('confirm')).toEqual([[null]]);
  });
});
