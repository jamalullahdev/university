# Enrollment and access operations

## Student journey

1. A new student creates an email and password account and receives an email verification link.
2. The student chooses courses. The checkout shows the price before payment; the server calculates the final price again.
3. Payment stays unavailable until the email is verified. Checkout creates a QR order and shows the owner's supplied JazzCash/Raast merchant QR. The student enters the exact amount in the payment app and submits the resulting transaction ID.
4. The server grants the selected courses only after owner review of a matching, unused merchant receipt, or after the separate verified JazzCash gateway path is enabled. A student's transaction claim or phone SMS alone does not unlock lessons.

## Owner actions

### Incoming QR payment messages

The owner-phone [receipt bridge](payment-message-bridge.md) can place parsed JazzCash QR receipt messages in a private review inbox. It does not unlock courses. The supplied static QR is now in checkout, and transaction-ID matching is in local code. The phone flow and cloud deployment still need setup and a real payment test.

The owner tools on checkout use an order reference and a review note. The screen controls are only a convenience; Cloud Functions must check owner identity before writing access.

| Action | When to use it | Result |
| --- | --- | --- |
| Automatic confirmation | Merchant callback or status inquiry confirms the order and amount | Transaction is marked used, order becomes paid, selected courses are granted. |
| Approve after verification | Merchant portal independently confirms payment but automatic confirmation did not complete | Owner records the order reference and evidence note; the existing manual callable grants access. |
| Revoke plan | Payment is reversed or shown to be invalid | The paid order becomes revoked, all account course access is paused, and a review hold blocks later automatic settlement from reopening it. |
| Restore reviewed plan | A revocation was mistaken and payment evidence is confirmed | Owner records a new review note. The original expiry is retained; the action does not create a payment. |

Manual approval is an override. Check the order reference, account, amount, and merchant evidence before using it. A note alone does not prove payment.

## Copy and automated traffic

- Full lessons and question banks stay outside public Hosting files and behind server entitlement checks. Public marketing HTML, CSS, and approved sample questions can still be copied by anyone who visits the site.
- `robots.txt` asks named AI crawlers not to fetch the site, and checkout/workspace carry `noindex` metadata. These are voluntary signals, not access controls. A URL instruction cannot stop a scraper that ignores them.
- Before release, verify the deployed Hosting manifest, Firestore rules, Cloud Functions, and payment callbacks. App Check and server rate controls can be considered after the Firebase backend is enabled and tested. Do not rely on visual copy blocking or JavaScript obfuscation.

## Deployment status

These changes are in the local checkout only. On 10 December 2026, the connected `vu-prephub` project reported Cloud Firestore and Cloud Functions APIs disabled, and the latest live Hosting release was from 9 December. The enrollment and payment backend therefore needs project setup and staging verification before this flow can be deployed as a working paid service.
