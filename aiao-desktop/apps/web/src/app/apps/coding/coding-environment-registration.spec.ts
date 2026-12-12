import { describe, expect, it } from 'vitest';

import { registrationErrorKey, registrationFromForm } from './coding-environment-registration';

function formData(entries: Record<string, string | string[]>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(entries)) {
    if (Array.isArray(value)) for (const part of value) data.append(name, part);
    else data.set(name, value);
  }
  return data;
}

describe('registrationFromForm 登记表单映射', () => {
  it('把字段、多选能力与授权勾选映射成提交结构', () => {
    expect(
      registrationFromForm(
        formData({
          name: 'Dev Box',
          system: 'macOS',
          address: 'https://dev.example',
          cap: ['coding', 'terminal'],
          authorized: 'on'
        })
      )
    ).toEqual({
      name: 'Dev Box',
      system: 'macOS',
      address: 'https://dev.example',
      capabilities: ['coding', 'terminal'],
      authorized: true
    });
  });

  it('没有授权勾选时 authorized 为 false，能力为空数组', () => {
    const registration = registrationFromForm(
      formData({ name: 'Dev', system: 'Linux', address: 'https://dev.example' })
    );
    expect(registration.authorized).toBe(false);
    expect(registration.capabilities).toEqual([]);
  });
});

describe('registrationErrorKey 登记失败原因映射', () => {
  it('地址不合法、字段不齐、重复地址各对应一条提示，未知原因回落到保存失败', () => {
    expect(registrationErrorKey(new Error('address'))).toBe('targets.addressError');
    expect(registrationErrorKey(new Error('invalid'))).toBe('targets.invalid');
    expect(registrationErrorKey(new Error('duplicate'))).toBe('targets.duplicate');
    expect(registrationErrorKey(new Error('boom'))).toBe('targets.saveError');
    expect(registrationErrorKey('duplicate')).toBe('targets.saveError');
  });
});
