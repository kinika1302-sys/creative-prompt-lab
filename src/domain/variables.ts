const VARIABLE_PATTERN = /{{\s*([A-Za-z][A-Za-z0-9_.-]*)\s*}}/g;

export function extractVariables(text: string): string[] {
  const variables = new Set<string>();
  for (const match of text.matchAll(VARIABLE_PATTERN)) {
    const name = match[1];
    if (name) variables.add(name);
  }
  return [...variables];
}

export function renderVariables(text: string, values: Readonly<Record<string, string>>): string {
  return text.replace(VARIABLE_PATTERN, (original: string, name: string) => {
    const value = values[name]?.trim();
    return value ? value : original;
  });
}
