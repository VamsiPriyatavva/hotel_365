export const SITE_CONFIG = {
  name: "Sneha Family Restaurant",
  tagline: "Authentic Andhra Dining & Catering",
  town: "Singarayakonda, Andhra Pradesh",
  phoneDisplay: "+91 93922 34671",
  phoneDial: "+919392234671",
  whatsappNumber: "919392234671",
  address: "7225+R79, Singarayakonda, Kanumalla, Andhra Pradesh 523101",
  hours: "11 am to 11 pm",
  mapsQuery: "7225+R79 Singarayakonda, Andhra Pradesh",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=7225%2BR79+Singarayakonda+Andhra+Pradesh",
  bookingFeeRupees: 100,
};

export const EVENT_TYPES = [
  "Wedding",
  "Birthday",
  "Family function",
  "Office event",
  "Other",
];

export const ORDER_TYPE_LABELS = {
  dine_in: "Dine-in",
  takeaway: "Takeaway",
};

export const PAYMENT_LABELS = {
  cash: "Cash",
  upi: "UPI",
  card: "Card",
};

export const RESERVATION_STATUS_LABELS = {
  new: "New",
  confirmed: "Confirmed",
  declined: "Declined",
};

export const CATERING_STATUS_LABELS = {
  new: "New",
  menu_agreed: "Menu agreed",
  rejected: "Rejected",
};

export const HIGHLIGHTS = [
  {
    id: "dishes",
    title: "160 dishes",
    text: "17 sections on the menu, from tiffin and dosa to biryani and tandoor.",
  },
  {
    id: "hours",
    title: SITE_CONFIG.hours,
    text: "Open for lunch, evening snacks and dinner.",
  },
  {
    id: "andhra",
    title: "Andhra cooking",
    text: "Full meals, gongura curries and dum biryani alongside North Indian dishes.",
  },
  {
    id: "veg",
    title: "Veg and non-veg",
    text: "Every dish on the menu is marked green or red, so choosing is quick.",
  },
  {
    id: "whatsapp",
    title: "Order on WhatsApp",
    text: "Pick your dishes here and send the order in one message.",
  },
  {
    id: "family",
    title: "Family dining",
    text: "Reserve a table ahead for your family or a group.",
  },
  {
    id: "functions",
    title: "Weddings and functions",
    text: "Tell us the date and guest count and we plan the food with you.",
  },
];

export const PHONE_REGEX = /^\+?[0-9][0-9\s-]{8,14}$/;

export function todayIST() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}

export function formatRupees(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

export function formatDateTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return String(iso);
  }
}

export function whatsappUrl(message) {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildOrderWhatsappMessage(order) {
  const lines = (order.items || []).map(
    (item) => `• ${item.item_name} x${item.quantity} = ₹${item.line_total}`
  );
  return [
    `Hello ${SITE_CONFIG.name}, I placed an order!`,
    `Bill: ${order.bill_reference}`,
    `Name: ${order.customer_name}`,
    `Phone: ${order.customer_phone}`,
    `Type: ${ORDER_TYPE_LABELS[order.order_type] || order.order_type}`,
    "",
    ...lines,
    "",
    `Total: ₹${order.total_amount} (Cash)`,
    order.notes ? `Notes: ${order.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
