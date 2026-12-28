/**
 * Shared JSDoc typedefs mirroring backend FastAPI Pydantic schemas.
 * Keeps the frontend in pure JavaScript (ES6+ / JSX) while providing full editor IntelliSense.
 */

/**
 * @typedef {"customer" | "owner" | "admin"} UserRole
 * @typedef {"dine_in" | "takeaway"} OrderType
 * @typedef {"cash" | "upi" | "card"} PaymentMethod
 * @typedef {"unpaid" | "paid"} PaymentStatus
 * @typedef {"new" | "confirmed" | "declined"} ReservationStatus
 * @typedef {"new" | "menu_agreed" | "rejected"} CateringStatus
 */

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} email
 * @property {string} full_name
 * @property {UserRole} role
 * @property {boolean} is_active
 * @property {string} created_at
 */

/**
 * @typedef {Object} MenuCategory
 * @property {number} id
 * @property {string} slug
 * @property {string} name
 * @property {string | null} image_url
 * @property {number} sort_order
 * @property {number} item_count
 */

/**
 * @typedef {Object} MenuItem
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {number} price
 * @property {string} category
 * @property {string} category_slug
 * @property {boolean} veg
 * @property {string | null} image_url
 * @property {boolean} is_available
 * @property {number} sort_order
 */

/**
 * @typedef {Object} OrderLine
 * @property {number} id
 * @property {string | null} [menu_item_id]
 * @property {string} item_name
 * @property {number} unit_price
 * @property {number} quantity
 * @property {number} line_total
 */

/**
 * @typedef {Object} BillRecord
 * @property {string} id
 * @property {string} bill_reference
 * @property {string} customer_name
 * @property {string} customer_phone
 * @property {OrderType} order_type
 * @property {PaymentMethod} payment_method
 * @property {PaymentStatus} [payment_status]
 * @property {string} [notes]
 * @property {number} total_amount
 * @property {string} created_at
 * @property {string | null} [completed_at]
 * @property {OrderLine[]} items
 */

/**
 * @typedef {Object} Reservation
 * @property {string} id
 * @property {string} name
 * @property {string} phone
 * @property {string} reservation_date
 * @property {string} reservation_time
 * @property {number} guests
 * @property {string} notes
 * @property {number} booking_fee
 * @property {ReservationStatus} status
 */

/**
 * @typedef {Object} CateringEnquiry
 * @property {string} id
 * @property {string} name
 * @property {string} phone
 * @property {string} event_type
 * @property {string} event_date
 * @property {number} guests
 * @property {string} details
 * @property {string} agreed_menu_notes
 * @property {CateringStatus} status
 */

export {};
