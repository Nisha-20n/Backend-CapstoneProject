# Finish and submit today: step-by-step

Deadline is 6 December 2026, so aim to be fully done by tonight. Follow the steps in order. Total time: about 4 to 5 hours.

## Step 1: Install tools (15 min)
1. Install Node.js LTS from nodejs.org (check with `node -v`).
2. Install VS Code and Git.
3. Make free accounts: GitHub, MongoDB Atlas, Render, Vercel, LinkedIn.

## Step 2: Create the free database on MongoDB Atlas (15 min)
1. Atlas > Create a free M0 cluster.
2. Database Access > Add user. Choose a username and password and save them.
3. Network Access > Add IP address > Allow access from anywhere (0.0.0.0/0).
4. Connect > Drivers > copy the connection string. It looks like
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/shopease`
   Put your real password in, and add `/shopease` before any `?`.

## Step 3: Run the project on your computer (20 min)
Unzip the project, open the `shopease` folder in VS Code, then in the terminal:

```bash
cd server
npm install
```
Copy `server/.env.example` to a new file named `server/.env` (on Windows: `copy .env.example .env`), open it and set:
```
PORT=5000
MONGO_URI=<your Atlas string from step 2>
JWT_SECRET=any_long_random_text_like_9fj3k2l4x8q7z1m5
CLIENT_URL=http://localhost:5173
```
Then:
```bash
npm run seed     # you should see "Seed complete."
npm run dev      # you should see "MongoDB connected"
```
New terminal:
```bash
cd client
npm install
npm run dev
```
Open http://localhost:5173.

## Step 4: Test everything (30 min)
Log in as customer (customer@shopease.com / Customer@123): search, filter, add to cart, wishlist, checkout, place order, view the order.
Log in as admin (admin@shopease.com / Admin@123): dashboard, add a product, change the order status to Delivered, then go back to the customer and write a review.
Also try: wrong password, registering the same email twice, opening /admin as a customer (it should redirect you).
If anything breaks, copy the exact error text from the terminal or browser console and ask me.

## Step 5: Put the code on GitHub (15 min)
1. GitHub > New repository named `shopease-mern-capstone` (public).
2. In the `shopease` folder:
```bash
git init
git add .
git commit -m "ShopEase MERN capstone"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/shopease-mern-capstone.git
git push -u origin main
```
The `.gitignore` already keeps `.env` and `node_modules` out. Never upload your `.env`.

Tip: the handbook asks for meaningful commits. Make a few more small commits as you tweak things (for example "update README", "fix styling").

## Step 6: Deploy the backend on Render (20 min)
1. Render > New > Web Service > connect your GitHub repo.
2. Root Directory: `server`. Build Command: `npm install`. Start Command: `npm start`.
3. Environment variables: `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL` (put `*` for now, update after step 7).
4. Deploy. Open the URL; you should see `{"message":"ShopEase API is running"}`.
   The free plan sleeps when idle, so the first request can take about 50 seconds.

## Step 7: Deploy the frontend on Vercel (15 min)
1. Vercel > Add New Project > import the same repo.
2. Root Directory: `client`. Framework: Vite.
3. Environment variable: `VITE_API_URL` = `https://YOUR-RENDER-URL.onrender.com/api`
4. Deploy and open the link. Log in with the demo accounts to confirm it works.
5. Go back to Render and set `CLIENT_URL` to your Vercel URL, then redeploy.

## Step 8: Documentation DOCX (20 min)
Open `ShopEase_Project_Documentation.docx`. Replace every [PLACEHOLDER] (name, roll number, links). Rewrite section 7 (difficulties) in your own words with problems you really hit. Keep it honest, because you may be asked about it.

## Step 9: Demo video, 2 minutes (30 min)
Screen-record with OBS, Loom, or the built-in recorder (Windows: Win+G; Mac: Shift+Cmd+5). Suggested script:
- 0:00 "This is ShopEase, an e-commerce app built with MERN." (10 s)
- 0:10 Customer: search, filter, product page, add to cart (30 s)
- 0:40 Checkout with address and mock payment, order confirmed (25 s)
- 1:05 Admin login: dashboard, update order status (30 s)
- 1:35 Customer tracks the order; mention JWT, roles and MongoDB (20 s)
Upload to YouTube (unlisted) or Google Drive (anyone with the link can view).

## Step 10: LinkedIn post (10 min)
Template (edit it into your own words):

> I just completed my MERN Stack capstone project: ShopEase, a full-stack e-commerce platform.
> Features: JWT authentication, role-based access (customer and admin), product search and filters, cart and wishlist, checkout with simulated payment, order tracking, and an admin dashboard with inventory and order management.
> Tech: MongoDB, Express, React, Node.js.
> Live demo: [link]  |  Code: [link]
> Thanks to my instructors for the guidance. Feedback is welcome!
> #MERN #FullStack #WebDevelopment #React #NodeJS #MongoDB #Capstone

Attach a screenshot or the demo video.

## Step 11: Submit (10 min)
Submit these five items: GitHub link, deployment link, documentation DOCX, LinkedIn post link, demo video link.

## Be ready to explain (viva)
- How login works: bcrypt hashes the password, the server signs a JWT, the client sends it in the `Authorization` header, the `protect` middleware verifies it (`server/middleware/auth.js`).
- Why admin routes are safe: `authorize('admin')` runs on the backend.
- What happens at checkout (`server/controllers/orderController.js`): check address and cart, validate stock, compute totals, create the order with snapshots, reduce stock, clear the cart.
- Why orders store snapshots: price and address changes must not rewrite history.
- Three routes you can demo in Postman: `POST /api/auth/login`, `GET /api/products`, `POST /api/orders`.

## Academic integrity
Read through the code and make sure you understand it before submitting. The handbook requires you to explain what you submit, and your college requires that the work is yours, so change the name, colours and products, and add something of your own (for example a coupon code field).
