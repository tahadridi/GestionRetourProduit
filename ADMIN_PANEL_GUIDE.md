# Admin Panel User Guide

## ✅ System Status
- ✅ Backend running on `http://localhost:8080/api`
- ✅ Frontend running on `http://localhost:61170`
- ✅ PostgreSQL database connected
- ✅ Product API configured
- ✅ Admin panel interface ready

---

## 🔑 Authentication

### Admin Login Credentials
```
Email: taha@admin.com
Password: 12345678
```

### ⚠️ IMPORTANT: Login is Required
The admin panel requires authentication via JWT token. You MUST:
1. **Go to the login page first** (not directly to admin panel)
2. **Enter admin credentials**
3. **JWT token is automatically stored** in localStorage
4. **Then navigate to Admin Panel** - requests will include the token

---

## 📊 Products Tab Overview

### Where Products are Displayed
**Location**: Admin Panel → "Produits" Tab (2nd tab)

### Product Display Area Shows:
- **Product Code** (badge, e.g., "PROD001")
- **Product Name** (displayed prominently)
- **Price in €** (HT = Hors Taxes)
- **Stock Level** (visual bar + unit count)
- **Action Buttons**: Edit & Delete

### Empty State
If no products show, it displays:
> "Aucun produit trouvé" (No products found)
> "Ajoutez votre premier produit au catalogue" (Add your first product)

---

## ➕ Adding a New Product

### Step 1: Open Product Form
- Click the blue **"Nouveau Produit"** button (top-right of Produits tab)
- The product form card appears

### Step 2: Fill in Product Details
| Field | Required | Example |
|-------|----------|---------|
| Code | ✅ Yes | `PROD005` |
| Nom (Name) | ✅ Yes | `Monitor 32"` |
| Description | ❌ Optional | `4K Ultra HD Display` |
| Prix (Price) | ❌ Optional | `599.99` |

### Step 3: Submit
- Click **"Enregistrer Produit"** (Save Product)
- Product appears in the grid below

### Step 4: Verify Success
- Green success message appears
- New product card displays in the products grid
- Stock level shows as 0 initially (set via update stock)

---

## ✏️ Editing a Product

### Edit Button Location
Each product card has an **Edit button** (pencil icon)

### Edit Process
1. Click the edit button on any product card
2. Product form populates with current values
3. Modify any fields
4. Click **"Enregistrer Produit"** 
5. Product grid updates with new values

---

## 🗑️ Deleting a Product

### Delete Button Location
Each product card has a **Delete button** (trash icon, red)

### Delete Process
1. Click the delete button (trash icon)
2. Product immediately removes from grid
3. Database is updated

---

## 📦 Current Test Products in Database

The following products are already loaded:

| Code | Name | Description | Price | Stock |
|------|------|-------------|-------|-------|
| PROD001 | Laptop | High performance laptop | 1299.99 | 10 |
| PROD002 | Mouse | Wireless mouse | 29.99 | 50 |
| PROD003 | Keyboard | Mechanical keyboard | 89.99 | 30 |
| PROD004 | Monitor | 27 inch display | 399.99 | 15 |

---

## 🔧 API Endpoints (Technical Reference)

### Product CRUD Endpoints
All endpoints require **Bearer Token** in Authorization header

```
GET    /api/products              → List all products
GET    /api/products/{id}         → Get product by ID
GET    /api/products/code/{code}  → Get product by code
POST   /api/products              → Create product
PUT    /api/products/{id}         → Update product
DELETE /api/products/{id}         → Delete product
PUT    /api/products/{id}/stock   → Update stock level
```

### Request Body Example (Create/Update)
```json
{
  "code": "PROD005",
  "nom": "Monitor 32 inches",
  "description": "4K Ultra HD Display",
  "prix": 599.99
}
```

---

## ❌ Troubleshooting

### Error: "Failed to load resource: the server responded with a status of 403"
**Cause**: Not logged in  
**Solution**: 
1. Logout if already logged in
2. Go to login page
3. Enter: `taha@admin.com` / `12345678`
4. Then navigate to Admin Panel

### Error: "404 Not Found on /api/products"
**Cause**: Backend not running or endpoint misconfigured  
**Solution**:
1. Check backend is running: `./mvnw spring-boot:run` in retours-backend folder
2. Verify port 8080 is listening
3. Restart browser if needed

### Products Not Showing After Login
**Cause**: Loading or API error  
**Solution**:
1. Open browser Developer Console (F12)
2. Check Network tab for failed requests
3. Check if JWT token is present in localStorage
4. Try refreshing page (Ctrl+F5)

### Can't Save New Product
**Cause**: Validation or permission error  
**Solution**:
1. Check all **required fields** are filled:
   - Code (cannot be empty)
   - Nom/Name (cannot be empty)
2. Ensure "Code" is unique (not used by another product)
3. Check browser console for error details
4. Verify JWT token hasn't expired

---

## 📝 Form Validation Rules

### Product Code
- ✅ Required
- ✅ Must be unique (no duplicates)
- ✅ Example format: `PROD001`, `SKU-2024-001`

### Product Name (Nom)
- ✅ Required
- ✅ Example: `Laptop Pro`, `Mouse Wireless`

### Price
- ❌ Optional
- ✅ Must be positive number if provided
- ✅ Format: `1299.99` or `29.99`

### Description
- ❌ Optional
- ✅ Can be any text

---

## 🎯 Summary

### Quick Start
1. **Login**: `taha@admin.com` / `12345678`
2. **Navigate**: Admin Panel → Produits tab
3. **View**: 4 test products display
4. **Add**: Click "Nouveau Produit" button
5. **Save**: Fill form & submit

### Key Points
- ✅ Products display in the **Produits tab** (products grid)
- ✅ Form appears when you click **"Nouveau Produit"**
- ✅ Edit/Delete buttons on each product card
- ✅ Success messages confirm actions
- ✅ All changes saved to PostgreSQL database

---

**Need Help?** Check the browser console (F12) for detailed error messages.
