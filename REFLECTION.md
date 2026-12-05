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
