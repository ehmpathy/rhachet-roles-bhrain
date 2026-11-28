export function calculateTotal(items: Array<{ price: number }>) {
  return items.reduce((total, item) => total + item.price, 0);
}
