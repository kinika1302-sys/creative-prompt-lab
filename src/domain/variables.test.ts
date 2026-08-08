import { describe, expect, it } from 'vitest';
import { extractVariables, renderVariables } from './variables';

describe('safe prompt variables', () => {
  it('extracts unique, ordered variable names', () => {
    expect(
      extractVariables('{{product}} in {{ lighting }} with {{product}} and {{camera.lens}}'),
    ).toEqual(['product', 'lighting', 'camera.lens']);
  });

  it('renders supplied values and preserves missing placeholders', () => {
    expect(renderVariables('{{subject}} in {{place}}', { subject: 'a fox' })).toBe(
      'a fox in {{place}}',
    );
  });

  it('does not execute template-like code', () => {
    const text = '{{constructor.constructor("return 1")()}}';
    expect(extractVariables(text)).toEqual([]);
    expect(renderVariables(text, {})).toBe(text);
  });
});
