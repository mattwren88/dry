export const $ = (id) => document.getElementById(id);

export const plural = (count, one, many) => (count === 1 ? one : many);

/** Makes an element. Text is always set as text, never as HTML. */
export function element(tag, className, ...children) {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...children);
  return node;
}
