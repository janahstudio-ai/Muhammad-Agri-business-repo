# Security Specification: Muhammad Agri Business

## 1. Data Invariants
1. **Admin Authority**: Only verified Google-authenticated administrators (`rukanali939@gmail.com`, `janahstudio.ai@gmail.com`, or UID present in `/admins/{uid}` with `email_verified == true`) can create, edit, or delete categories, products, and store/payment settings, or read/manage customer orders and payment receipts.
2. **PII Isolation**: Customer PII (`customerName`, `mobile`, `whatsapp`, `address`, `notes`) in `/orders/{orderId}` and payment screenshots in `/orderReceipts/{orderId}` are strictly restricted to `isAdmin()` for both `get` and `list`.
3. **Real-Time Tracking Separation**: Public shipment tracking operates exclusively on `/orderTracking/{trackingCode}` via single-document `get` (no public `list`) and excludes customer names, phone numbers, street addresses, and receipts.
4. **Payment Integrity**: Manual transfers (`bank_transfer`, `easypaisa`, `jazzcash`) created by customers must initialize with `paymentStatus: 'awaiting_verification'` and `orderStatus: 'pending'`. Customers can never self-verify payments (`verified` / `paid`) or alter order status.
5. **Atomic Order Creation**: Every `/orders/{orderId}` creation must atomically create its matching `/orderTracking/{trackingCode}` projection in the same batch (`existsAfter` / `getAfter` invariant), and any `/orderReceipts/{orderId}` creation must match an atomic `/orders/{orderId}` creation.
6. **Temporal & Schema Strictness**: Every write enforces strict `keys().hasAll(...)` / `keys().hasOnly(...)`, string length bounds, ID regexes, and `request.time` server timestamps.
7. **Contact Inquiry PII Isolation**: Customer inquiries in `/contactMessages/{messageId}` must initialize with `status: 'new'` and are strictly restricted to `isAdmin()` for `get`, `list`, `update`, and `delete`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield PERMISSION_DENIED)
1. **Unauthenticated Product Creation**: Unauthenticated user attempts `create` on `/products/p1`.
2. **Self-Assigned Admin Escalation**: Authenticated non-admin user attempts `create` on `/admins/{ownUid}` with `role: "owner"`.
3. **Unverified Admin Email Spoof**: User token with `email: "rukanali939@gmail.com"` and `email_verified: false` attempts `read` on `/orders/o1`.
4. **Customer Payment Self-Verification**: Checkout payload attempts `create` on `/orders/o1` with `paymentMethod: "bank_transfer"` and `paymentStatus: "verified"`.
5. **Customer Order Status Skipping**: Checkout payload attempts `create` on `/orders/o1` with `orderStatus: "delivered"`.
6. **Orphaned Order Without Tracking Projection**: Client creates `/orders/o1` without creating `/orderTracking/{trackingCode}` in the same `writeBatch`.
7. **PII Blanket Read on Orders**: Unauthenticated or non-admin user attempts `get` or `list` on `/orders` or `/orders/o1`.
8. **Receipt Scraping**: Unauthenticated or non-admin user attempts `get` or `list` on `/orderReceipts` or `/orderReceipts/o1`.
9. **Public Tracking Enumeration**: Unauthenticated user attempts `list` query on `/orderTracking`.
10. **Shadow Field Injection**: Payload adds an unpermitted ghost field (`isVerified: true` or `discountOverride: 100`) to `/orders/o1`, `/products/p1`, or `/contactMessages/m1`.
11. **Path ID Poisoning**: Request targets `/products/bad$id!!` or a 1,500-character document ID.
12. **Client Timestamp Forgery**: Payload passes a backdated client `createdAt` or `updatedAt` timestamp instead of `request.time` (`serverTimestamp()`).
13. **Contact Message PII Read / Status Tampering**: Non-admin user attempts `list` on `/contactMessages` or creates `/contactMessages/m1` with `status: 'replied'`.
