# Security Specification - LocalService

## 1. Data Invariants
- A user profile must have a valid `role` (USER, PROVIDER, ADMIN).
- A service provider entry must belong to a valid user profile with the `PROVIDER` role.
- A service request must have a customer ID and a category.
- Only admins can verify providers.

## 2. The "Dirty Dozen" Payloads (Denial Tests)
1. **Identity Spoofing**: User A trying to update User B's profile.
2. **Privilege Escalation**: User trying to set their own `role` to `ADMIN`.
3. **Invalid Status**: User trying to set a service request to a status not in the enum.
4. **Self-Verification**: Provider trying to set `verified: true` on their own profile.
5. **ID Poisoning**: Sending an extremely long string as a document ID.
6. **Timestamp Spoofing**: Sending a client-side timestamp instead of `serverTimestamp()`.
7. **Cross-User Leak**: User A trying to list User B's private service requests.
8. **Field Injection**: Adding extra "ghost" fields to a user profile object.
9. **Role Modification**: Provider trying to change their role back to USER after having data in `providers` collection.
10. **Rating Manipulation**: User trying to set their own rating as a provider.
11. **Negative Rates**: Setting `hourlyRate` to a negative value.
12. **Anonymous Access**: Non-logged in user trying to create a service request.

## 3. Test Runner
We will use `firebase/rules-unit-testing` logic (conceptually) to verify these.
