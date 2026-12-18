export interface ElementOptions {
  className?: string;
  text?: string;
  attrs?: Record<string, string>;
}

export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: ElementOptions = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  const { className, text, attrs = {} } = options;

  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  for (const [name, value] of Object.entries(attrs)) {
    element.setAttribute(name, value);
  }

  element.append(...children);
  return element;
}
