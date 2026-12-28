# Frontend Planning, Step 1: Actors, Screens, Flows

| Field | Value |
|---|---|
| Student | Mohamad Reda |
| Project name | my-project-hydraulic (inventory and debt tracking for a hydraulic equipment shop with one shop and two warehouses) |
| Repo link | https://github.com/mohamadreda9099-netizen/my-project-hydraulic |
| API contract link or path | /hydraulic-api.postman_collection.json |
| ERD / schema link or path | /src/app/prisma/schema.prisma |
| Started on | 2026-12-15 |
| Submitted on | YYYY-MM-DD |

Notation used in this file: {id} stands for the numeric id that the Postman collection writes as 1 (for example GET /api/products/1 is written GET /api/products/{id}). Query parameters are written by name only (GET /api/products?page&limit).

---

## Part A: Actors and jobs

How the actors come from the schema and the auth model:

- users.role is admin or staff. The role is read from the database on every request, so a role change or a deleted user takes effect on the very next request.
- Every route except POST /api/auth/login needs a Bearer token. The token expires after 1 hour (JWT_EXPIRES_IN_SECONDS, default 3600) and has no refresh.
- POST /api/users is public only while the users table is empty; the first user becomes admin. After that only an admin can create users, and they are created as staff.
- Customers and suppliers are database rows but never log in. They are records the staff work on, not actors.
- Every stock movement, sale and payment stores user_id, so staff can see each other's records. There is no per-user data ownership.

| Actor | Primary job (the one thing they come back to do) | First thing they must see on landing | Frequency | Must never see or do |
|---|---|---|---|---|
| Staff (shop or warehouse employee, role staff) | Record a sale from a location and take the payment, or record stock coming in or moving between warehouses | The sales list with a clear "New sale" action, and stock per location | Many times a day | Create, edit or delete products, categories, suppliers or customers' records (edit/delete); rename locations; see or create users |
| Admin (shop owner, role admin) | Check what is owed and what is low in stock, and keep the product catalogue correct | Dashboard: total customer balances, recent sales, stock per location | Daily | Delete a product, customer or supplier that still has history (the server refuses with 409; the UI must not offer it as if it will work) |
| Logged-out visitor (no token, or token removed by logout) | Sign in | The sign-in screen, and after sign-in the page of the link they opened | Every new session | Any data screen. Every deep link (for example /sales/42) must go to sign-in and come back to the same URL after login |
| First-run installer (nobody in the users table yet) | Create the first account, which becomes the admin | The setup screen asking for name, email and password | Once per installation | See the setup screen again after the first user exists (POST /api/users then needs an admin token) |
| Brand-new staff user in an empty system (no products, no stock, no customers) | Understand what to do first | Empty states that say what is missing and who can fix it ("No products yet: ask the admin to add them") | First days only | A blank table with no explanation, or a "New sale" button that leads to a form with nothing to pick |
| User with an expired session (token older than 1 hour) | Continue what they were doing | Sign-in prompt over the current screen, then the same screen with the form still filled | Several times a day for staff who stay logged in | Lose a half-built sale because the token expired |
| User whose access was revoked while inside the app (account deleted, or role changed from admin to staff) | None: they must be stopped cleanly | Deleted: sign-in screen with "Your account no longer exists". Downgraded: the unauthorized screen on the next admin action, and admin buttons hidden after the next load | Rare | Keep using admin buttons that are still on the screen from before the change |
| Admin and staff sharing one screen (products, categories, customers, suppliers, customer detail) | Same screen, different buttons | Staff: list and detail only. Admin: plus create, edit, delete | Every visit | Staff must never see a create/edit/delete button that the server will answer with 403 |

**Actor I almost forgot and why it matters:**

The user whose session expires in the middle of a sale. Tokens last one hour with no refresh, so a shop employee who signs in at 8:00 and builds a five-line sale at 9:05 gets 401 on submit. If the frontend just redirects to sign-in, the whole cart is lost. The sale form must keep its draft and resume after the user signs in again.

---

## Part B: Screen inventory, mapped to the contract

### B.1 Screen table

| # | Screen | Route | Purpose (one line) | Endpoints consumed | Access | Primary flow? |
|---|---|---|---|---|---|---|
| 1 | Sign in | /login | Get a token and the user's role | POST /api/auth/login | public | yes (step 3) |
| 2 | Sign up (first-run setup) | /setup | Create the first account, which becomes the admin | POST /api/users | public (only while no user exists) | yes (step 2) |
| 3 | Forgot password | /forgot-password | Tell the user how to get a new password | none (see Findings #1) | public | no |
| 4 | Dashboard | / | Overview: stock per location, recent sales, customers who owe money | GET /api/stock, GET /api/sales?page&limit, GET /api/customers | session | yes (step 1 lands here after login) |
| 5 | Products list | /products | Browse and find products | GET /api/products?page&limit, GET /api/categories | session | yes (picker source in step 4) |
| 6 | Product detail | /products/{id} | One product and its stock in each location | GET /api/products/{id}, GET /api/stock?product_id&location_id | session | no |
| 7 | Create product (modal on /products) | /products?new=1 | Add a product | POST /api/products, GET /api/categories | role:admin | no |
| 8 | Edit product (modal on /products/{id}) | /products/{id}?edit=1 | Change name, code, category, price, unit | PUT /api/products/{id}, GET /api/categories | role:admin | no |
| 9 | Delete product (confirm modal) | /products/{id} | Delete a product with no history | DELETE /api/products/{id} | role:admin | no |
| 10 | Categories | /categories | List, add, rename, delete categories | GET /api/categories, GET /api/categories/{id}, POST /api/categories, PUT /api/categories/{id}, DELETE /api/categories/{id} | session (writes: role:admin) | no |
| 11 | Stock | /stock | Quantity of every product in every location, filterable | GET /api/stock?product_id&location_id, GET /api/locations | session | yes (step 5 checks the stock went down) |
| 12 | Stock movements list | /stock-movements | History of in, out and transfer movements | GET /api/stock-movements?page&limit | session | no |
| 13 | New stock movement | /stock-movements/new?type=in, ?type=out, ?type=transfer | Receive from a supplier, take out, or transfer between locations | POST /api/stock-movements, GET /api/products?page&limit, GET /api/locations, GET /api/suppliers | session | no |
| 14 | Sales list | /sales | Past sales, newest first | GET /api/sales?page&limit | session | no |
| 15 | New sale | /sales/new | Build a sale (lines, location per line, discount, paid amount, customer) and submit it | GET /api/products?page&limit, GET /api/stock?product_id&location_id, GET /api/locations, GET /api/customers, POST /api/sales | session | yes (step 4) |
| 16 | Sale detail | /sales/{id} | The saved sale: lines, totals, paid, remaining, payments | GET /api/sales/{id} | session | yes (step 5) |
| 17 | Customers list | /customers | Find a customer and see their balance; add a customer | GET /api/customers, POST /api/customers | session | no |
| 18 | Customer detail | /customers/{id} | Balance, sales and payments of one customer | GET /api/customers/{id}, GET /api/customers/{id}/sales, GET /api/customers/{id}/payments | session | no |
| 19 | Edit / delete customer (modal on /customers/{id}) | /customers/{id}?edit=1 | Fix name or phone, or delete a customer with no history | PUT /api/customers/{id}, DELETE /api/customers/{id} | role:admin | no |
| 20 | Record payment (modal on /customers/{id} and /sales/{id}) | /customers/{id}?pay=1, /sales/{id}?pay=1 | Take money from a customer, optionally against one sale | POST /api/payments | session | no |
| 21 | Payments list | /payments | All payments received | GET /api/payments | session | no |
| 22 | Suppliers list | /suppliers | List suppliers; admin adds one | GET /api/suppliers, POST /api/suppliers | session (create: role:admin) | no |
| 23 | Supplier detail | /suppliers/{id} | Supplier info and everything received from them; admin edits or deletes | GET /api/suppliers/{id}, GET /api/suppliers/{id}/movements, PUT /api/suppliers/{id}, DELETE /api/suppliers/{id} | session (edit/delete: role:admin) | no |
| 24 | Locations | /settings/locations | See the shop and the two warehouses; rename them | GET /api/locations, PUT /api/locations/{id} | role:admin | no |
| 25 | Users | /settings/users | See all users and add staff accounts | GET /api/users, POST /api/users | role:admin | yes (step 2, for staff accounts) |
| 26 | Settings / profile | /settings | Own name, email, role; change password; sign out | POST /api/auth/logout (profile and password: none, see Findings #2 and #4) | session | no |
| 27 | Not found | any unknown route, and any {id} the server answers with 404 | Say the page or record does not exist, link back to the list | none | public | no |
| 28 | Unauthorized | /unauthorized, and shown in place of any screen the server answers with 403 | Say the user's role cannot do this | none | session | no |
| 29 | Global error | shown in place of any screen on 500 or network failure | Say something went wrong, offer retry | none | public | no |

### B.2 Page or modal decisions

| Screen | Page or modal | Reason |
|---|---|---|
| 2 Sign up (first-run setup) | Page | Nobody is logged in yet; there is no list to keep, and it must be reachable by its own URL |
| 7 Create product | Modal | Five short fields; the admin usually adds several products in a row and wants to stay on the list |
| 8 Edit product | Modal | Same five fields; the user should see the product detail behind it |
| 10 Create / rename category | Modal (inline in the list) | A single field; leaving the list for one field is wasteful |
| 13 New stock movement | Page | Product, type, quantity, from, to and supplier: long enough to need its own URL, and the type in the URL lets the dashboard link straight to "receive stock" or "transfer" |
| 15 New sale | Page | The longest form in the app (many lines, location per line, discount, payment, customer); must be resumable after a session loss and safe to refresh |
| 17 Create customer | Modal | Two fields (name, phone); usually created from inside the sale form's customer picker, so the sale must stay behind it |
| 19 Edit customer | Modal | Two fields; customer detail stays visible |
| 20 Record payment | Modal | Amount, method and optional sale; the user needs the balance and sale behind it to know how much to enter |
| 22 Create supplier | Modal | Three fields |
| 23 Edit supplier | Modal | Three fields; supplier history stays visible |
| 24 Rename location | Modal (inline) | One field |
| 25 Create user | Modal | Name, email, password; admin stays on the users list |
| 26 Change password | Modal | Two fields; blocked until the endpoint exists (Findings #4) |

### B.3 Deep-link check

I went through every route in B.1 and asked: if this URL is pasted into a new tab, does it have everything it needs from the URL and the stored session alone?

| Screen | Why it breaks when opened directly | To be fixed in |
|---|---|---|
| Every role-dependent screen (5, 6, 10, 17, 18, 22, 23, 24, 25) after a refresh | The role and name come only from the login response. If the user object is held only in memory, a refresh or a new tab does not know whether to show admin buttons, and there is no endpoint to ask for it again (Findings #2). Decision: store the login response user next to the token until the endpoint exists | routing step |
| Any screen when the token is kept only in memory | A new tab has no token, so every deep link sends the user to sign in even though they are signed in. Decision: keep the token in storage that survives a refresh | routing step |
| 15 New sale | The cart is form state. Opening /sales/new directly works, but a refresh or a session loss loses the lines. Decision: keep the draft in session storage under the user's id | routing step |
| 16 Sale detail right after submit | Works only if the form redirects to /sales/{id} and the screen loads the sale with GET /api/sales/{id}. It breaks if the success page is shown from the POST response held in memory. Decision: always redirect and reload | routing step |
| 5, 12, 14 lists with pagination and filters | Page number and filters (product, location) must be in the query string, otherwise a shared link always opens page 1 with no filter | routing step |
| 7, 8, 19, 20 modals | Opening /products?new=1 or /customers/{id}?pay=1 directly must open the list or detail first and then the modal. If the modal is only opened by a click, the link shows the page without it | routing step |

### B.4 Audit 1: screens with no endpoint

- 3 Forgot password: no endpoint to request or reset a password (Findings #1)
- 26 Settings / profile: no endpoint to read the signed-in user (Findings #2) or to change one's own password (Findings #4). Only sign out has an endpoint
- 25 Users, the "deactivate", "change role" and "remove" actions that the revoked-access actor needs: no endpoint (Findings #3)

Not counted here because they are not data screens: 27 Not found, 28 Unauthorized, 29 Global error.

### B.5 Audit 2: endpoints with no screen

I went through the Postman collection request by request (37 distinct method and path pairs, counting the three POST /api/stock-movements examples and the two POST /api/sales examples once each).

| Endpoint | Resolution |
|---|---|
| POST /api/auth/login | screen #1 |
| POST /api/auth/logout | screen #26 |
| GET /api/users | screen #25 |
| POST /api/users | screens #2 and #25 |
| GET /api/categories | screens #5, #7, #8, #10 |
| GET /api/categories/{id} | screen #10 (rename modal loads the current name) |
| POST /api/categories | screen #10 |
| PUT /api/categories/{id} | screen #10 |
| DELETE /api/categories/{id} | screen #10 |
| GET /api/products?page&limit | screens #5, #13, #15 |
| GET /api/products/{id} | screen #6 |
| POST /api/products | screen #7 |
| PUT /api/products/{id} | screen #8 |
| DELETE /api/products/{id} | screen #9 |
| GET /api/locations | screens #11, #13, #15, #24 |
| PUT /api/locations/{id} | screen #24 |
| GET /api/suppliers | screens #13, #22 |
| GET /api/suppliers/{id} | screen #23 |
| POST /api/suppliers | screen #22 |
| PUT /api/suppliers/{id} | screen #23 |
| DELETE /api/suppliers/{id} | screen #23 |
| GET /api/suppliers/{id}/movements | screen #23 |
| GET /api/customers | screens #4, #15, #17 |
| GET /api/customers/{id} | screen #18 |
| POST /api/customers | screens #17 and #15 (create from the customer picker) |
| PUT /api/customers/{id} | screen #19 |
| DELETE /api/customers/{id} | screen #19 |
| GET /api/customers/{id}/sales | screen #18 |
| GET /api/customers/{id}/payments | screen #18 |
| GET /api/stock?product_id&location_id | screens #4, #6, #11, #15 |
| GET /api/stock-movements?page&limit | screen #12 |
| POST /api/stock-movements | screen #13 |
| GET /api/sales?page&limit | screens #4, #14 |
| GET /api/sales/{id} | screen #16 |
| POST /api/sales | screen #15 |
| GET /api/payments | screen #21 |
| POST /api/payments | screen #20 |

Result: every endpoint is used by at least one screen. No removals proposed.

---

## Part C: The primary flow and every branch

### C.1 Primary flow

**Core action of this product:**

Record a sale of products taken from a specific location (shop, warehouse 1 or warehouse 2), with the stock going down at that location and any unpaid part added to the customer's balance, then see the saved sale.

#### Step 1: Find the app

The user opens the app's URL (or a deep link someone sent them). The frontend looks for a stored token. No token: go to /login and remember the requested URL. Token present: go to the requested URL, or / (Dashboard). If the users table may be empty (first install), the sign-in screen links to /setup.

This step does not touch the server (the token is only checked for presence here; it is validated by the first data request). No branches required.

#### Step 2: Register

There is no public self sign-up. Two cases:
- First install: the installer fills name, email and password on /setup (screen #2), POST /api/users, and becomes the admin.
- Every later user: the admin opens /settings/users (screen #25), fills the create-user modal, POST /api/users with the admin's token, and the new account is staff. The admin gives the staff member their email and password.

- Branch: Session lost (401). First install: cannot happen, the route is public while no users exist. Admin creating staff: the admin's token expired; the modal stays open with the typed values, a sign-in prompt appears over it, and after sign-in the admin presses Create again.
  - User loses: nothing; the typed name and email are kept, the password field is cleared.
- Branch: Not allowed (403). A staff user reached the create-user modal (stale admin buttons after their role was downgraded). Show the unauthorized screen and remove the Users link.
  - User loses: the typed values in the modal, accepted for v1.
- Branch: Client validation fails. Empty name, email not in email format, password too short. Show the message under each field, do not send the request.
  - User loses: nothing.
- Branch: Server validation fails (400). The server's validation disagrees with the client (rules out of sync) or the body was not valid JSON. Show the server's messages under the matching fields (this endpoint returns a list of path and message, unlike the others, see Findings #6).
  - User loses: nothing.
- Branch: Conflict (409). The email is already used by another account. Show "This email already has an account" on the email field.
  - User loses: nothing.
- Branch: Not found (404). n/a: POST /api/users takes no id and never returns 404.
  - User loses: n/a.
- Branch: Server or network failure. Show the global error inside the form with a Retry button. The account may or may not have been created; on retry, a 409 for the same email means it was.
  - User loses: nothing; the form keeps its values.
- Branch: Slow (5+ seconds). Disable the Create button and show "Creating account..." so it is not pressed twice.
  - User loses: nothing.
- Branch: Success (201). First install: go to /login with the email filled in and "Account created, please sign in". Admin creating staff: close the modal, add the new user to the list, show a confirmation.
  - User loses: nothing.

#### Step 3: Log in

The user enters email and password on /login (screen #1). POST /api/auth/login returns a token valid for one hour and the user (id, name, email, role).

- Branch: Session lost (401). On this step 401 means wrong email or password (the server gives the same message for both). Show "Wrong email or password" above the form and keep the email.
  - User loses: the typed password, on purpose.
- Branch: Not allowed (403). n/a: the login route has no role check and never returns 403.
  - User loses: n/a.
- Branch: Client validation fails. Empty email or password, or email not in email format. Show the message under the field, do not send.
  - User loses: nothing.
- Branch: Server validation fails (400). Body rejected by the server's login schema. Show the message above the form.
  - User loses: the typed password.
- Branch: Conflict (409). n/a: login does not create anything and never returns 409.
  - User loses: n/a.
- Branch: Not found (404). n/a: an unknown email returns 401, not 404, on purpose so attackers cannot tell which emails exist.
  - User loses: n/a.
- Branch: Server or network failure. Show "Could not reach the server, try again" with a Retry button.
  - User loses: the typed password.
- Branch: Slow (5+ seconds). Disable the button, show "Signing in...".
  - User loses: nothing.
- Branch: Success (200). Store the token, the expiry time and the user. Go to the URL remembered in step 1, or to / (Dashboard). Show or hide admin buttons from user.role.
  - User loses: nothing.

#### Step 4: Do the core action (record a sale)

The user opens /sales/new (screen #15). This step has two server-touching parts.

**Step 4a: the form loads its data.** GET /api/products?page&limit, GET /api/locations, GET /api/customers, and GET /api/stock?product_id&location_id for each product added, so the form can show how much is available at the chosen location.

- Branch: Session lost (401). Token expired before or while the form loads. Show the sign-in prompt; after sign-in, reload the form data and restore the saved draft.
  - User loses: nothing (the draft is in session storage).
- Branch: Not allowed (403). n/a: these GET routes need a login but no role.
  - User loses: n/a.
- Branch: Client validation fails. n/a: loading takes no user input.
  - User loses: n/a.
- Branch: Server validation fails (400). n/a in practice: the frontend builds the page, limit and filter values itself (limit is never above 100).
  - User loses: n/a.
- Branch: Conflict (409). n/a: GET requests never return 409.
  - User loses: n/a.
- Branch: Not found (404). n/a: list endpoints return an empty list, not 404. An empty product list shows "No products yet, ask the admin to add them" (brand-new user actor).
  - User loses: n/a.
- Branch: Server or network failure. Show the global error in place of the form with Retry. Do not show an empty form, it would look like there are no products.
  - User loses: nothing; the draft is kept.
- Branch: Slow (5+ seconds). Show a loading skeleton for the pickers; the user cannot add lines until products and locations are loaded.
  - User loses: time only.
- Branch: Success (200). Pickers are filled; each line shows the available quantity at its location.
  - User loses: nothing.

**Step 4b: the user submits the sale.** The user adds lines (product, location, quantity), optionally picks a discount (percent or fixed), enters the paid amount, picks a customer (required when not fully paid), and presses Save. POST /api/sales. The server calculates every price, total and remaining amount; the totals the form shows are a preview only.

- Branch: Session lost (401). The token expired while the user built the sale (one-hour tokens, Findings #10). Keep the whole draft, show the sign-in prompt over the form, and after sign-in return to the filled form. Do not resend automatically; the user presses Save again.
  - User loses: nothing, as long as the draft is in session storage.
- Branch: Not allowed (403). n/a: POST /api/sales allows any logged-in user, admin or staff; it has no role check.
  - User loses: n/a.
- Branch: Client validation fails. No lines; a quantity of zero or less; the same check the server does on totals (discount above the subtotal, percent above 100, paid amount above the total); paid amount below the total with no customer chosen; a quantity above what the stock screen showed for that location (warning only, the server decides). Show the message next to the line or field, do not send.
  - User loses: nothing.
- Branch: Server validation fails (400). Something changed after the form loaded: a product, location or customer was deleted ("Product not found", "Customer not found"), or the product price changed so the discount is now above the subtotal or the paid amount is above the total. Show the server message above the form, reload products and customers, keep the lines.
  - User loses: nothing; may need to fix one line or the paid amount.
- Branch: Conflict (409). Not enough stock at the chosen location for one line, usually because someone else sold or moved it since the form loaded. The server saves nothing. Reload the stock for every line, mark the line that is short, suggest another location that has enough.
  - User loses: nothing; the sale was not saved and the draft is intact.
- Branch: Not found (404). n/a: POST /api/sales reports missing products, locations or customers as 400, not 404 (see the 400 branch and Findings #8).
  - User loses: n/a.
- Branch: Server or network failure. The dangerous case: the sale may have been saved even though no response came back. Do not resend automatically. Show "We could not confirm the sale. Check the sales list before trying again" with a link to /sales filtered to today. Keep the draft until the user confirms.
  - User loses: nothing, but risks a duplicate sale and a double stock deduction if they press Save again blindly (Findings #5).
- Branch: Slow (5+ seconds). Disable Save and every field, show "Saving sale..."; a second click must not send a second request.
  - User loses: nothing.
- Branch: Success (201). Clear the draft from session storage, redirect to /sales/{id} with the id from the response.
  - User loses: nothing.

#### Step 5: See the result

The user lands on /sales/{id} (screen #16). GET /api/sales/{id} shows the lines, subtotal, discount, total, paid and remaining, and the customer. From here they can open the customer (new balance) or the stock screen (quantity went down at that location).

- Branch: Session lost (401). Possible when the page is opened later from a link. Sign-in prompt, then back to the same /sales/{id}.
  - User loses: nothing.
- Branch: Not allowed (403). n/a: GET /api/sales/{id} needs a login but no role; staff can see every sale.
  - User loses: n/a.
- Branch: Client validation fails. The {id} in the URL is not a positive whole number (for example /sales/abc). Show the not-found screen without calling the server.
  - User loses: nothing.
- Branch: Server validation fails (400). The id passes the client check but the server rejects it (for example a number too large). Show the not-found screen.
  - User loses: nothing.
- Branch: Conflict (409). n/a: GET requests never return 409.
  - User loses: n/a.
- Branch: Not found (404). The sale id does not exist (wrong link). Show the not-found screen with a link to /sales.
  - User loses: nothing.
- Branch: Server or network failure. Show the global error with Retry. Right after a successful submit, add "Your sale was saved" so the user does not create it again.
  - User loses: nothing; the sale is saved.
- Branch: Slow (5+ seconds). Show a loading skeleton of the receipt layout.
  - User loses: time only.
- Branch: Success (200). Show the sale. If remaining is above zero, show the amount owed and a "Record payment" action (screen #20).
  - User loses: nothing.

### C.2 Branch coverage check

| Step | 401 | 403 | Client validation | 400 | 409 | 404 | 500 / network | Slow | Success |
|---|---|---|---|---|---|---|---|---|---|
| 2 Register (POST /api/users) | yes | yes | yes | yes | yes | n/a: no id, never returns 404 | yes | yes | yes |
| 3 Log in (POST /api/auth/login) | yes | n/a: no role check | yes | yes | n/a: creates nothing | n/a: unknown email returns 401 | yes | yes | yes |
| 4a Load sale form (GET products, locations, customers, stock) | yes | n/a: no role check | n/a: no user input | n/a: frontend builds the query | n/a: GET | n/a: lists return empty | yes | yes | yes |
| 4b Submit sale (POST /api/sales) | yes | n/a: no role check | yes | yes | yes | n/a: missing records return 400 | yes | yes | yes |
| 5 See sale (GET /api/sales/{id}) | yes | n/a: no role check | yes | yes | n/a: GET | yes | yes | yes | yes |

### C.3 Secondary flows

#### Flow: Receive stock from a supplier (POST /api/stock-movements, type in)

- Session lost: Sign-in prompt over the form, then back to /stock-movements/new?type=in with product, quantity, location and supplier still filled. User loses: nothing.
- Validation failed: Client: no product, quantity zero or less, no destination location. Server (400): product, location or supplier was deleted since the form loaded; show the message on the field and reload the pickers. User loses: nothing.
- Server failed: "We could not confirm this movement. Check the movements list before trying again." No automatic resend, the stock may already have gone up. User loses: nothing, risk of a duplicate (Findings #5).
- Success: Go to /stock-movements with the new row on top and "50 pcs added to Warehouse 1". User loses: nothing.

#### Flow: Transfer stock between locations (POST /api/stock-movements, type transfer)

- Session lost: Same as receive: sign in, return to the filled form. User loses: nothing.
- Validation failed: Client: same location chosen for from and to, quantity zero or less. Server: 400 for a deleted product or location; 409 "Not enough stock" when the source location no longer has the quantity, then reload the stock and show what is available. User loses: nothing.
- Server failed: Same as receive: check the movements list before trying again. User loses: nothing, risk of a duplicate.
- Success: Go to /stock-movements, show "10 pcs moved from Shop to Warehouse 2". User loses: nothing.

#### Flow: Record a customer payment (POST /api/payments)

- Session lost: Sign-in prompt over the payment modal, amount kept. User loses: nothing.
- Validation failed: Client: amount zero or less, or above the customer's balance or the sale's remaining amount. Server (400): amount above the balance or remaining (another payment was recorded meanwhile), or the sale does not belong to the customer; server (404): customer or sale was deleted. Reload the balance and show the new maximum. User loses: nothing.
- Server failed: "We could not confirm the payment. Check the customer's payments before trying again." User loses: nothing, risk of a duplicate payment (Findings #5).
- Success: Close the modal, refresh the balance and the payments list, show "Payment of 20 recorded". User loses: nothing.

#### Flow: Add a product (admin, POST /api/products)

- Session lost: Sign-in prompt over the modal, fields kept. User loses: nothing.
- Validation failed: Client: empty name or code, price below zero, no category. Server: 400 for a rejected field or a deleted category; 409 when the product code already exists (show it on the code field). User loses: nothing.
- Server failed: Show the error inside the modal with Retry. A retry that returns 409 for the same code means the first one was saved. User loses: nothing.
- Success: Close the modal, add the product to the list, show "Product added". User loses: nothing.

#### Flow: Sign out (POST /api/auth/logout)

- Session lost: The token was already expired or revoked; treat it as signed out. User loses: nothing.
- Validation failed: n/a, no input. Clear local data and go to /login anyway. User loses: nothing.
- Server failed: Clear the token and the stored user locally, go to /login. The token stays valid on the server until it expires, accepted for v1. User loses: nothing.
- Success: Clear the token, the stored user and any sale draft, go to /login. User loses: nothing.

---

## Contract Findings Log

| # | Screen or flow | What is missing or wrong in the contract | Proposed change | Status (mentor) |
|---|---|---|---|---|
| 1 | Screen #3 Forgot password | No endpoint to request or reset a password. In a shop with an admin, self-service email reset is not needed | Add PUT /api/users/{id}/password, role:admin, so the admin sets a new password; the forgot-password screen then says "Ask your admin to reset your password" | |
| 2 | Deep-link check, screen #26 Settings, role-based buttons | No endpoint returns the signed-in user. After a refresh the frontend cannot confirm the role, and a role changed by the admin is not visible until the next login | Add GET /api/auth/me, session, returning id, name, email, role | |
| 3 | Actor "access revoked while inside the app", screen #25 Users | No way to deactivate a user, change a role or remove a user. The server already handles a deleted user (401) and a role change (403) on the next request, but nothing in the contract can cause either | Add PATCH /api/users/{id} (role, active) and DELETE /api/users/{id}, role:admin; the admin cannot remove or downgrade the last admin | |
| 4 | Screen #26 Settings | No endpoint for a user to change their own password | Add PUT /api/auth/password, session, body current and new password | |
| 5 | Step 4b, receive and transfer flows, payment flow | POST /api/sales, POST /api/stock-movements and POST /api/payments are not idempotent. After a network failure the user cannot know if the record was saved, and a retry can create a second sale with a second stock deduction | Accept an Idempotency-Key header on these three endpoints; the frontend generates one key per form submission and sends the same key on retry | |
| 6 | Step 2, every error message on every screen | /api/users answers errors as an error field (sometimes a list of path and message), every other route answers a message field with one string. The frontend needs one error format | Make /api/users use the shared error handler and return a message field like the other routes | |
| 7 | Step 2 | The POST /api/users body field for the password is called passwordHash but carries the plain password | Rename the field to password in the contract and the validation | |
| 8 | Step 4b, receive and payment flows | Missing related records are reported differently: POST /api/sales and POST /api/stock-movements return 400 "Product not found" / "Customer not found", POST /api/payments returns 404 "Customer not found" | Pick one rule for the whole API (proposal: 400 for a missing id inside the body, 404 only for the id in the URL) and update POST /api/payments | |
| 9 | Step 4a customer and product pickers, screens #17, #21 | GET /api/customers, GET /api/suppliers and GET /api/payments show no pagination or search in the contract, and GET /api/products shows only page and limit (max 100). With hundreds of products or customers, the sale form's pickers cannot search | Add a search parameter (name or code) to GET /api/products and GET /api/customers, and page and limit to GET /api/customers and GET /api/payments | |
| 10 | Actor "user with an expired session", step 4b | Tokens last one hour and there is no refresh endpoint, so staff are signed out every hour during the working day | Add POST /api/auth/refresh, or raise the default token lifetime to a working day for v1 | |

**Notes:**

How I checked: I read the Postman collection request by request for B.5, and read the route files under src/app/api for the auth rule (withAuth, roles) and the status codes each endpoint can return, so the n/a reasons in C.2 come from the code and not from guesses. The schema used is src/app/prisma/schema.prisma (the one with the user role and revoked tokens). There is also an older schema.prisma at the repo root without the role; it should be deleted so nobody plans against the wrong one.

---

## Submission checklist

- [x] Part A lists every actor, including the logged-out visitor and the brand-new user with no data
- [x] Every actor row has all five columns filled
- [x] Part B has one row per screen, including sign in, sign up, forgot password, settings, not-found, unauthorized, and global error
- [x] Every data screen names at least one endpoint from the approved contract, written exactly as in the contract
- [x] Every endpoint in the contract appears in at least one screen row, or has a Findings Log entry proposing its removal (B.5)
- [x] Every create and edit screen has a page-or-modal decision with a reason (B.2)
- [x] Every screen is marked public, session, or role
- [x] Part C has the primary flow as numbered steps with a stated core action
- [x] Every server-touching step in the primary flow has all nine mandatory branches (C.2 has no empty cells)
- [x] Every branch states what the user loses
- [x] Secondary flows have the four mandatory branches
- [x] Contract Findings Log is filled, or says "No findings" with how you checked
- [x] No drawings, wireframes, Figma links, colors, or code anywhere in this file
- [x] File is at /docs/frontend-planning-step-1.md in the project repo

---

## Mentor review (do not fill)

| Result | pass / conditional pass / redo |
|---|---|
| Reviewer | |
| Date | |
| Notes | |
