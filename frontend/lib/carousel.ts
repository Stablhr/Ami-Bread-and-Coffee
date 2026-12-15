/** Steps from card `from` to card `to`, the short way round (-2, -1, 0, 1, 2…). */
export function offsetFrom(from: number, to: number, count: number) {
  let offset = (to - from + count) % count;
  if (offset > count / 2) offset -= count;
  return offset;
}
