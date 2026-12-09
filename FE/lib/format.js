const money = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});

const number = new Intl.NumberFormat("vi-VN");

const time = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  dateStyle: "short",
  timeStyle: "short",
});

export function formatMoney(value) {
  return money.format(value || 0);
}

export function formatXu(value) {
  return `${number.format(value || 0)} Xu`;
}

export function formatTime(value) {
  if (!value) return "";
  return time.format(new Date(value));
}
