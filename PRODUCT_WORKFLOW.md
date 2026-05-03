# Product Management Workflow - Visual Summary

## 🎬 Step-by-Step Workflow

### STEP 1️⃣: LOGIN (Required First)
```
Visit: http://localhost:61170
      ↓
Click "Login" (if not already logged in)
      ↓
Enter Email:    taha@admin.com
Enter Password: 12345678
      ↓
Click "Submit" or "Sign In"
      ↓
✅ JWT Token stored in localStorage
```

### STEP 2️⃣: GO TO ADMIN PANEL
```
From Dashboard or Navbar
      ↓
Click "Admin Panel" link
      ↓
✅ Page loads successfully (JWT token sent in headers)
```

### STEP 3️⃣: SELECT "PRODUITS" TAB
```
Admin Panel opens with 3 tabs:
┌─────────────────────────────────────┐
│ 👥 Utilisateurs │ 📦 Produits │ 📊 Analytique │
└─────────────────────────────────────┘

Click the "📦 Produits" tab (2nd tab)
      ↓
✅ Products section loads
```

### STEP 4️⃣: VIEW EXISTING PRODUCTS
```
Products Tab Content:
┌─────────────────────────────────────────────────────────┐
│ Catalogue Produits                   [+ Nouveau Produit]│
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │  PROD001    │  │  PROD002    │  │  PROD003    │    │
│  │   Laptop    │  │    Mouse    │  │  Keyboard   │    │
│  │ 1299.99 € HT│  │  29.99 € HT │  │  89.99 € HT │    │
│  │ ████████░░  │  │ ██████████░ │  │ ███████░░░░ │    │
│  │ 10 unités   │  │ 50 unités   │  │ 30 unités   │    │
│  │ [Edit][Del] │  │ [Edit][Del] │  │ [Edit][Del] │    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
│                                                         │
│  ┌─────────────┐                                       │
│  │  PROD004    │                                       │
│  │   Monitor   │                                       │
│  │ 399.99 € HT │                                       │
│  │ █████░░░░░░ │                                       │
│  │ 15 unités   │                                       │
│  │ [Edit][Del] │                                       │
│  └─────────────┘                                       │
└─────────────────────────────────────────────────────────┘
```

✅ **This is where products display!**

### STEP 5️⃣: ADD A NEW PRODUCT
```
Click blue button "Nouveau Produit" (top-right)
      ↓
Form appears:
┌────────────────────────────────────┐
│ Créer un produit            [X]    │
├────────────────────────────────────┤
│ Code:        [PROD005______]       │
│ Nom:         [My New Product_____] │
│ Description: [Optional desc_____]  │
│ Prix:        [599.99_______]       │
│                                    │
│           [Enregistrer Produit]    │
└────────────────────────────────────┘

Fill in the fields:
├─ Code (required):        PROD005
├─ Nom (required):         Monitor 32"
├─ Description (optional): 4K Ultra HD
└─ Prix (optional):        599.99

Click "Enregistrer Produit"
      ↓
✅ Product added to grid below form
✅ Form clears for next product
```

### STEP 6️⃣: EDIT AN EXISTING PRODUCT
```
On any product card, click EDIT button (pencil icon)
      ↓
Form populates with current values
      ↓
Modify any field
      ↓
Click "Enregistrer Produit"
      ↓
✅ Product card updates immediately
```

### STEP 7️⃣: DELETE A PRODUCT
```
On any product card, click DELETE button (trash icon - red)
      ↓
✅ Product instantly disappears from grid
✅ Removed from database
```

---

## 📍 WHERE PRODUCTS APPEAR

### Location in Admin Panel:
```
Dashboard
   ↓
[Click Admin Panel]
   ↓
Admin Panel
   ├─ 👥 Utilisateurs Tab (Users)
   ├─ 📦 Produits Tab  ← ⭐ PRODUCTS APPEAR HERE ⭐
   └─ 📊 Analytique Tab (Analytics)
```

### Products Grid Layout:
- Products display as **cards in a responsive grid**
- Each card shows: Code, Name, Price, Stock level, Edit/Delete buttons
- Empty state message if no products exist
- Loading spinner while fetching from backend

---

## 🔍 DEBUGGING - What If Products Don't Show?

### Check #1: Are you logged in?
```
Open Browser DevTools (F12)
   ↓
Go to "Application" tab → "Local Storage"
   ↓
Look for key: "access_token"
      └─ ✅ If present: Logged in successfully
      └─ ❌ If missing: You're not logged in
```

### Check #2: Is the JWT token being sent?
```
Open Browser DevTools (F12)
   ↓
Go to "Network" tab
   ↓
Refresh page (Ctrl+F5)
   ↓
Look for GET request: api/products
   ↓
Click on it → Go to "Headers" tab
   ↓
Look for: Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
      └─ ✅ If present: Token is being sent
      └─ ❌ If missing: Interceptor not working
```

### Check #3: Backend response?
```
Same as Check #2, but look at "Response" tab
   ↓
✅ Success (200): Shows JSON array of products
❌ 403 Forbidden: Token invalid or missing
❌ 404 Not Found: Endpoint doesn't exist
❌ 500 Error: Backend error
```

---

## ✅ SUCCESS CHECKLIST

Before you start, verify:

- [ ] Backend running on port 8080
  ```
  ps aux | grep "spring-boot"
  ```
  Should show Spring Boot process

- [ ] Frontend running on port 61170
  ```
  Visit http://localhost:61170
  ```
  Should load the page

- [ ] Database has test users
  ```
  PostgreSQL connection active
  Table "user" populated
  ```

- [ ] Can login with admin credentials
  ```
  Email: taha@admin.com
  Password: 12345678
  ```

- [ ] JWT token in localStorage after login
  ```
  DevTools → Application → Local Storage → access_token
  ```

✅ **All checks passed?** You're ready to go!

---

## 🚀 QUICK START (3 Steps)

1. **Login**: Visit http://localhost:61170
   - Email: `taha@admin.com`
   - Password: `12345678`

2. **Go to Admin Panel** → Click "Produits" tab

3. **Click "Nouveau Produit"** and fill in the form

**✅ Done!** Your product appears in the grid.

---

## 📚 Additional Resources

- [Full Admin Panel Guide](./ADMIN_PANEL_GUIDE.md)
- [Backend API Reference](./GuideComplet.md)
- [Project Setup](./README.md)

