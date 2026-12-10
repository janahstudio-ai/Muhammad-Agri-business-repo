# Firebase Setup Guide — Muhammad Agri Business

This application uses **Firebase Authentication (Google Sign-In)** and **Cloud Firestore** (provisioned in `firebase-applet-config.json`).

## 1. Provisioned Services
- **Firestore Database ID**: Configured in `firebase-applet-config.json` (`firestoreDatabaseId`).
- **Firestore Security Rules**: Defined in `firestore.rules` and deployed via Firebase Rules deployment.
- **Google Authentication**: Used exclusively for secure Admin access (no hardcoded admin passwords in frontend code).

## 2. Admin Access Configuration
- By default, the verified Google account configured during provisioning (`rukanali939@gmail.com`) is authorized as the owner admin in `firestore.rules`.
- To authorize additional administrators, create a document at `/admins/{uid}` with fields:
  - `email`: string
  - `displayName`: string
  - `role`: `"owner"` or `"manager"`
  - `createdAt`: server timestamp

## 3. Initial Demo Catalog Seeding
1. Click **Admin Panel (ایڈمن پینل)** in the footer or mobile menu.
2. Sign in with your verified Google Admin account.
3. Click **Seed Initial Demo Catalog (ابتدائی ڈیمو کیٹلاگ شامل کریں)** to populate the 4 initial categories, 4 clearly labeled demo products, and default storefront/payment account documents.
4. Update your real **Bank Account / Easypaisa / JazzCash** details, **WhatsApp / Phone**, **Delivery Charges**, **Brand Logo**, and **Products** inside the Admin Dashboard.

## 4. Security Rules Verification
- Run ESLint security check on Firestore rules:
  ```bash
  npx eslint firestore.rules
  ```
- Review `security_spec.md` and `firestore.rules.test.ts` for the 12 adversarial security payloads (PII isolation on `/orders` and `/orderReceipts`, customer payment self-verification prevention, atomic `/orderTracking` creation).
