# Week 1 reflection

Answer each question in 1–3 sentences, in your own words.

1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?
- In DOM, you manually write step by step instructions like create and update.
-In React, you describe what the UI should look like and React handles updating the DOM automatically. 

2. Why must a component name start with a capital letter?
-To distinguish between React components and HTML elements.

3. What does a fragment <>...</> do, and why not just use a <div>?
-To group multiple elements together without adding an extra  node

4. Name one benefit of splitting the UI into small components.
-Improves code reusability and makes your code easier to maintain, test, and debug.

# Week 6 reflection
1. Explain, step by step, what happens from the moment you click
Place order until the new order appears on your Orders page.
Name the functions in your own code that run, and say why you
never call setOrders yourself.

-When I click Place order, CheckoutForm calls handlePlaceOrder in CartPage. That calls placeOrders in services/orders.js, which groups the cart by vendorId and uses a writeBatch to create one order per vendor, each with status: 'Received' and serverTimestamp(). After batch.commit(), I call clearCart() and navigate('/orders'). On the Orders page, useMyOrders has an onSnapshot listener filtered by studentUid. When Firestore gets the new documents, the listener fires and passes the orders to setOrders inside the hook. I never call setOrders myself after ordering because the listener already updates state whenever the data changes, including when a status is edited in the console.

2. Why is orders a top-level collection, and why does each order
copy vendorName and each item’s name and price instead of
storing only IDs?
-A student's orders span several vendors. A top-level collection lets one query (studentUid == uid) fetch them all. Under each vendor you would need a separate query per vendor or a collection-group query.
-Vendors and students both need to find orders, so orders belong to neither one.
-Firestore has no joins. Copying vendorName and each item's name and price means one read shows the whole order. It is a snapshot of what was bought. If you later change a price or rename or delete a menu item, old orders and their totals stay correct.

3.
-My personal feature filters a vendor's menu items by selected dietary tags in real time. Its data lives in Firestore at vendors/{vendorId}/menu/{itemId} on each menu item document's tags array field (for example, ["Vegan", "Dairy-Free"]). In src/services/vendors.js, subscribeToMenu builds a filtered Firestore query using query(menuRef, where('tags', 'array-contains-any', tagsToFilter)) whenever one or more tags are selected, and otherwise listens to menuRef. This function is called from src/hooks/useVendor.js with selectedTags in the useEffect dependency array so toggling checkboxes on VendorPage.jsx updates the live onSnapshot subscription immediately. 
<<<<<<< HEAD
=======

# Week 7 reflection
1. Copy one rule from your firestore.rules (the order or the menu rule) and explain it line by line: who is allowed, and which condition stops everyone else.

*FOR THE CREATE SIGN IN*
-allow create: — Declares that this rule governs create operations (writing a brand-new document) under /orders/{orderId}.
-if signedIn() — First gatekeeper: requires request.auth != null. Anyone who is unauthenticated is immediately denied before any document fields or helper lookups are evaluated.   
-&& request.resource.data.studentUid == request.auth.uid — Ensures the incoming order (request.resource.data) sets studentUid to the caller's own UID. This stops a signed-in user from forging an order under another student's UID.   
-&& request.resource.data.status == 'Received' — Forces every newly created order to start in the 'Received' state. This stops anyone from creating an order already marked 'Preparing', 'Ready', or 'Collected'.   
-&& request.resource.data.vendorOwnerUid == vendorOwner(request.resource.data.vendorId) 
— Requires the vendorOwnerUid field on the new order to match the ownerUid stored on the target /vendors/{vendorId} document (via vendorOwner(...)). This prevents spoofing a different vendor owner on the order.

-A signed in user is allowed where anyone setting a different studentid will fail.

2.For users, vendors, menu and orders: who can read and who can write each one, according to your rules?

-For users, signed-in users (or admins) can generally read and update their own profile, while admins control privileged roles. 
-For vendors and menu items, users can read shop and menu data, whereas admins (and vendor owners for their own shop/menu) handle writes. 
-For orders, students and vendors can only read orders tied to their own UID or shop's ownerUid; any signed-in user can create an order if studentUid, status ('Received'), and vendorOwnerUid match the rules; and updates or deletes are restricted to authorized owners or admins.

3. Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?

-Hiding vendor buttons in React only changes what appears in the browser UI—it does not protect the database. Any signed-in student can still open browser DevTools, call the Firebase client SDK or Firestore REST API directly, or send modified requests with spoofed price values.
- What stops is Firestore Security Rules enforced on Google's servers 
-A proper allow write / allow update rule on menu items checks the caller's authentication and authorization—such as requiring isAdmin() or verifying that request.auth.uid matches the vendor shop's ownerUid (vendorOwner(vendorId))
-It rejects any write from a non-owner student with Missing or insufficient permissions

# Week 8 reflection
1. List your tests (at least 3). For each: what it checks, and what bug it would catch.
- validation.test.js — accepts a complete, valid order
- What it checks: Verifies that validateCheckout returns {} (no validation errors) when given a valid name, mahallah, and pickup time within opening hours (12:30).   
- What bug it would catch: A regression where a valid order is wrongly rejected—such as an overly strict name-length check, a broken pickup-time upper bound (> '22:00'), or an accidental error entry added by default.

- validation.test.js — reports every missing field
What it checks: Verifies that passing empty strings for name, mahallah, and pickupTime returns error keys for all three fields (['name', 'mahallah', 'pickupTime']).   
-What bug it would catch: Short-circuiting or else if logic that stops after the first missing field instead of reporting every required field that is blank.

- validation.test.js — rejects a pickup time outside opening hours
- What it checks: Verifies that a pickup time outside allowed hours (such as 23:15) triggers a pickupTime validation error matching /between/.   
- What bug it would catch: Removing, inverting, or misconfiguring the opening/closing time boundary comparison in validateCheckout.

- ProtectedRoute.test.jsx — sends a guest to the login page & shows the page to a signed-in user
- What it checks: Verifies that an unauthenticated user (user: null) visiting /orders is redirected to /login, while an authenticated user (user: { uid: 'u1' }) can view the protected route.   
- What bug it would catch: Route guard logic that allows guests to reach protected pages or blocks signed-in users from accessing routes they are allowed to view.

2. Your deployment: the steps you ran, your live URL, and one problem you hit (e.g. 404 on refresh) with its fix.
- Authenticated and listed projects via npx firebase-tools login and npx firebase-tools projects:list, then initialized Hosting for campuseats-2410656 with npx firebase-tools init hosting.
- Configured firebase.json with "public": "dist", the SPA rewrite rule ({ "source": "**", "destination": "/index.html" }), and "firestore": { "rules": "firestore.rules" }.   
- Added "deploy": "npm run build && npx firebase-tools deploy" to package.json and ran npm run deploy to build dist/ and publish to Firebase Hosting.
- LIVE URL: https://campuseats-2410656.web.app
- Problem : 
During firebase init hosting, the public directory was initially set to public , so 404.html error showered. I fixed this by updating firebase.json to use "public": "dist" with the catch-all rewrite to /index.html then re-running npm run deploy.

3. One decision from Weeks 5–8 you would make differently now, and why.
- What I would do differently: 
- Extract validation logic (like checkout validation) into standalone helper modules and write unit/component tests alongside feature work earlier
- Why?
- It made validateCheckout fast and straightforward to test and having tests earlier would have caught edge cases and regressions sooner rather than retrofitting test coverage at the end. 
