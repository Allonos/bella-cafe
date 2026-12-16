export function debounce<A extends unknown[]>(
  callback: (...args: A) => void,
  wait: number
): (...args: A) => void {
  let timer: ReturnType<typeof setTimeout> | undefined;

  return (...args: A): void => {
    clearTimeout(timer);
    timer = setTimeout(() => callback(...args), wait);
  };
}
