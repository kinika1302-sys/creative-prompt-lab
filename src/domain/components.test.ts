import { describe, expect, it } from 'vitest';
import { createComponent, editComponent } from './components';

describe('component operations', () => {
  it('creates and edits reusable components', () => {
    const component = createComponent({
      name: ' Soft light ',
      category: 'Lighting',
      text: ' Window light ',
      tags: ['soft', 'soft'],
    });
    expect(component.name).toBe('Soft light');
    expect(component.tags).toEqual(['soft']);
    expect(editComponent(component, { ...component, text: 'North light' }).text).toBe(
      'North light',
    );
  });

  it('rejects unusable components', () => {
    expect(() => createComponent({ name: '', category: 'Camera', text: '', tags: [] })).toThrow();
  });
});
