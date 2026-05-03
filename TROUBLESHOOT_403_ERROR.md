# Troubleshooting: 403 Error - Access to Products Denied

## 🔴 The Error You're Seeing

```
Failed to load resource: the server responded with a status of 403 ()
api/products: Failed to load resource: the server responded with a status of 404 (Not Found)
```

---

## 🔍 What This Means

| Error | Meaning | Cause |
|-------|---------|-------|
| **403 Forbidden** | Request reached backend but was **rejected** | Missing or invalid JWT token |
| **404 Not Found** | The endpoint appears not to exist | This is likely the failed OPTIONS preflight request |

---

## 🎯 Root Cause

### Why is this happening?

The backend has **strict authentication requirements**:

```
SecurityConfig.java:
  
  .authorizeHttpRequests(auth -> auth
      .requestMatchers("/auth/**").permitAll()           ← Login endpoint: no auth needed
      .requestMatchers("/test/**").permitAll()           ← Test endpoints: no auth needed
      .requestMatchers("/health/**").permitAll()         ← Health check: no auth needed
      .anyRequest().authenticated()                      ← ALL OTHER ENDPOINTS: AUTH REQUIRED ✅
  )
```

**Translation:**
- ✅ Login endpoint → No authentication needed
- ✅ Health check → No authentication needed  
- ❌ **Products endpoint** → **REQUIRES JWT token**
- ❌ **All other endpoints** → **REQUIRE JWT token**

### What this means for you:

```
❌ WRONG WAY (Current):
   1. Visit Admin Panel directly
   2. Try to load products
   3. No JWT token sent
   4. Backend says "403 Forbidden"

✅ RIGHT WAY:
   1. Login first (generates JWT token)
   2. Token stored in localStorage
   3. Visit Admin Panel
   4. JWT token automatically sent with each request
   5. Backend says "200 OK" - products load!
```

---

## ✅ How to Fix It

### Solution: Login First!

#### Step 1: Find the Login Page
```
URL: http://localhost:61170
    ↓
You should see a Login form
```

#### Step 2: Enter Admin Credentials
```
Email:    taha@admin.com
Password: 12345678
```

#### Step 3: Click Login
```
Backend receives request
  ↓
Verifies email & password
  ↓
✅ Credentials correct
  ↓
Generates JWT token: eyJhbGciOiJIUzI1NiJ9...
  ↓
Sends token back to browser
  ↓
Frontend interceptor saves to localStorage
```

#### Step 4: Verify Token in Browser
```
Open Developer Tools (F12)
  ↓
Go to "Application" tab
  ↓
Click "Local Storage" → "http://localhost:61170"
  ↓
Look for key: "access_token"
  ↓
✅ If present: You're logged in!
```

#### Step 5: Now Access Admin Panel
```
Go to Admin Panel
  ↓
Select "Produits" tab
  ↓
JwtInterceptor automatically adds token:
   Authorization: Bearer {your_token}
  ↓
Backend receives token
  ↓
Backend validates token
  ↓
✅ Token valid
  ↓
Returns products list (200 OK)
  ↓
Products display in grid!
```

---

## 🔐 How JWT Authentication Works

### Request Flow (After Login):

```
BROWSER                           BACKEND
   ↓                                 ↓
User clicks Admin Panel
   ↓
Angular component: loadProducts()
   ↓
HTTP GET /api/products
   ↓
JwtInterceptor intercepts request
   ├─ Get token from localStorage
   └─ Add header: Authorization: Bearer {token}
   ↓
Send Request with Authorization header
                                  ↓ Request arrives
                                  ↓
                              JwtAuthenticationFilter
                              ├─ Extract token from Authorization header
                              ├─ Validate token signature
                              ├─ Decode token claims (user ID, role, etc.)
                              ├─ ✅ Token valid?
                              │  └─ Set user in SecurityContext
                              │
                              ├─ ❌ Token invalid/expired?
                              │  └─ Return 401 Unauthorized
                              │
                              ↓
                          ProductController
                          ├─ User authenticated ✅
                          ├─ Query database for products
                          └─ Return JSON array
                              ↓
Response with products (200 OK)
   ↓
Browser receives response
   ↓
Angular component updates
   ↓
Products display in grid ✅
```

---

## 🚨 Common Mistakes

### ❌ Mistake 1: Going Directly to Admin Panel
```
❌ WRONG:
   http://localhost:61170
   → Click "Admin Panel" without logging in
   → 403 error!
   
✅ RIGHT:
   http://localhost:61170
   → Login first
   → THEN click "Admin Panel"
```

### ❌ Mistake 2: Using Wrong Credentials
```
❌ WRONG:
   Email: something@other.com
   Password: wrongpassword
   → Login fails
   → No token generated
   
✅ RIGHT:
   Email: taha@admin.com
   Password: 12345678
   → Login succeeds
   → Token generated
```

### ❌ Mistake 3: Token Expired
```
❌ WRONG:
   Logged in 24 hours ago
   Token expired
   → 401 error
   
✅ RIGHT:
   Token expires after 24 hours
   → Login again to get new token
   → OR refresh token endpoint automatically refreshes it
```

### ❌ Mistake 4: Clearing Browser Data
```
❌ WRONG:
   Cleared localStorage
   Token deleted
   → Requests fail
   
✅ RIGHT:
   Token stored in localStorage
   → Keep localStorage intact
   → Or login again to regenerate
```

---

## 🔧 What to Check

### Check 1: Is Backend Running?
```
PS> netstat -ano | Select-String "8080"

Output should show:
  TCP    0.0.0.0:8080    0.0.0.0:0    LISTENING    {PID}

✅ Yes, running
❌ No, not running → Start it: ./mvnw spring-boot:run
```

### Check 2: Is Frontend Running?
```
PS> netstat -ano | Select-String "61170"

Output should show backend port listening

✅ Yes, running
❌ No, not running → Start it: npx ng serve
```

### Check 3: Can You Access Login Page?
```
Visit: http://localhost:61170

✅ Page loads → Frontend working
❌ Connection refused → Frontend not running
❌ Page errors → Check console for errors
```

### Check 4: Can You Login?
```
Enter credentials:
  Email: taha@admin.com
  Password: 12345678

✅ Login succeeds, redirects → Credentials correct
❌ Login fails → Check credentials or database
❌ No response → Backend not responding
```

### Check 5: Is Token Saved?
```
F12 → Application → Local Storage

✅ Key "access_token" exists → Token saved
❌ Key missing → Token not generated or deleted
```

### Check 6: Is Token Being Sent?
```
F12 → Network tab → Refresh

Click on request: GET /api/products
  → Headers tab

✅ Authorization: Bearer {token} present → Token sent
❌ Authorization header missing → Interceptor not working
```

---

## 📋 Step-by-Step Debugging Guide

### If You Still Get 403 After Login:

#### Step 1: Open Developer Console
```
Press F12
  ↓
Go to "Console" tab
  ↓
Type: localStorage.getItem('access_token')
  ↓
✅ If returns a long string starting with "eyJ" → Token exists
❌ If returns null → Token not saved
```

#### Step 2: Check Network Requests
```
F12 → Network tab
  ↓
Click on Produits tab to trigger request
  ↓
Find request: GET api/products
  ↓
Click on it
  ↓
Go to "Headers" tab
  ↓
Look for: Authorization: Bearer...
  ✅ Present → Token being sent
  ❌ Missing → Interceptor not working
```

#### Step 3: Check Response
```
Same request, click "Response" tab
  ↓
✅ See JSON array of products → Backend responding
❌ See 403 error details → Token invalid or expired
❌ See 404 error → Endpoint not found
```

#### Step 4: Try Logout/Login Again
```
Logout (if logout button exists)
  ↓
Close browser completely
  ↓
Clear browser cache: Ctrl+Shift+Delete
  ↓
Visit http://localhost:61170 again
  ↓
Login with credentials
  ↓
Try accessing Admin Panel again
```

---

## ✅ Quick Fix Checklist

- [ ] Backend running on port 8080 (`./mvnw spring-boot:run`)
- [ ] Frontend running on port 61170 (`npx ng serve`)
- [ ] Visit login page: `http://localhost:61170`
- [ ] Login with: `taha@admin.com` / `12345678`
- [ ] Check localStorage for `access_token` (F12 → Application → Local Storage)
- [ ] Navigate to Admin Panel
- [ ] Select "Produits" tab
- [ ] Products should display

---

## 🎯 Summary

| Issue | Cause | Fix |
|-------|-------|-----|
| 403 Forbidden | Not logged in | Login first with admin credentials |
| 404 Not Found | Preflight request failing | Login first, token required for CORS |
| No products showing | Still loading or error | Wait or refresh, check console |
| Can't login | Wrong credentials | Use: taha@admin.com / 12345678 |
| Token missing | Not logged in | Login to generate token |
| Token expired | Over 24 hours old | Login again |

---

## 🆘 Still Stuck?

1. **Check browser console** for detailed error messages (F12 → Console)
2. **Check backend logs** for server-side errors
3. **Verify database** has products: `SELECT * FROM product;`
4. **Verify user exists**: `SELECT * FROM "user" WHERE email='taha@admin.com';`
5. **Restart both servers** (backend + frontend)
6. **Clear browser cache** (Ctrl+Shift+Delete) and cookies

---

## 📞 Important Contacts

- **Backend Logs**: Check terminal running `./mvnw spring-boot:run`
- **Frontend Logs**: F12 → Console tab
- **Database**: PostgreSQL on localhost:5432/retours_db

