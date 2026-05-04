# Admin Panel Improvements - Blue/White Theme & Better User Management

## Summary
The admin panel has been updated with:
1. ✅ Real data from backend API (already working)
2. 🔄 Need to add: Better user add/edit modal (instead of prompts)
3. 🔄 Need to add: Delete user functionality
4. 🔄 Need to change: Purple theme → Blue/White theme

## Current Status

### ✅ Working Features:
- Users are loading from database (7 users)
- JWT authentication working
- HTTP interceptor adding tokens
- Separate loading states for users and products

### 🔄 Improvements Needed:

## 1. Replace Prompt-based User Management with Modal

### Current Code (uses browser prompts):
```typescript
createUser(): void {
  const nom = prompt("Nom de l'utilisateur:");
  const email = prompt("Email:");
  const role = prompt("Rôle (ADMIN, EMPLOYE_QUALITE, CLIENT):");
  // ...
}
```

### Improved Code (use modal):

Add to component class properties:
```typescript
userModalVisible = false;
userModalTitle = '';
editingUser: User | null = null;
```

Replace methods with:
```typescript
createUser(): void {
  this.editingUser = {
    id: 0,
    nom: '',
    email: '',
    role: 'CLIENT',
    actif: true,
    dateCreation: new Date().toISOString()
  };
  this.userModalVisible = true;
  userModalTitle = 'Nouvel Utilisateur';
}

editUser(userId: number): void {
  const user = this.users.find(u => u.id === userId);
  if (user) {
    this.editingUser = { ...user };
    this.userModalVisible = true;
    this.userModalTitle = 'Modifier l\'utilisateur';
  }
}

saveUser(): void {
  if (!this.editingUser) return;
  
  if (this.editingUser.id === 0) {
    // Create
    this.userService.create(this.editingUser).subscribe({
      next: (user) => {
        this.users.push(user);
        this.userModalVisible = false;
        this.editingUser = null;
      }
    });
  } else {
    // Update
    this.userService.update(this.editingUser.id, this.editingUser).subscribe({
      next: (updated) => {
        const index = this.users.findIndex(u => u.id === this.editingUser!.id);
        if (index !== -1) this.users[index] = updated;
        this.userModalVisible = false;
        this.editingUser = null;
      }
    });
  }
}

cancelUserEdit(): void {
  this.userModalVisible = false;
  this.editingUser = null;
}

deleteUser(userId: number): void {
  const user = this.users.find(u => u.id === userId);
  if (user && confirm(`Supprimer ${user.nom}?`)) {
    this.userService.delete(userId).subscribe({
      next: () => {
        this.users = this.users.filter(u => u.id !== userId);
      }
    });
  }
}
```

## 2. Add User Modal to Template

Add after the users list:
```html
<!-- User Modal -->
<div class="modal-overlay" *ngIf="userModalVisible" (click)="cancelUserEdit()">
  <div class="modal-card" (click)="$event.stopPropagation()">
    <div class="modal-header">
      <h3>{{ userModalTitle }}</h3>
      <button class="modal-close" (click)="cancelUserEdit()">×</button>
    </div>
    
    <div class="modal-body" *ngIf="editingUser">
      <div class="form-group">
        <label>Nom complet *</label>
        <input [(ngModel)]="editingUser.nom" placeholder="Jean Dupont" />
      </div>
      
      <div class="form-group">
        <label>Email *</label>
        <input type="email" [(ngModel)]="editingUser.email" placeholder="jean@example.com" />
      </div>
      
      <div class="form-group">
        <label>Rôle *</label>
        <select [(ngModel)]="editingUser.role">
          <option value="ADMIN">Administrateur</option>
          <option value="EMPLOYE_QUALITE">Employé Qualité</option>
          <option value="CLIENT">Client</option>
        </select>
      </div>
      
      <div class="form-group">
        <label class="checkbox-label">
          <input type="checkbox" [(ngModel)]="editingUser.actif" />
          <span>Compte actif</span>
        </label>
      </div>
    </div>
    
    <div class="modal-footer">
      <button class="btn-secondary" (click)="cancelUserEdit()">Annuler</button>
      <button class="btn-primary" (click)="saveUser()">
        {{ editingUser?.id === 0 ? 'Créer' : 'Enregistrer' }}
      </button>
    </div>
  </div>
</div>
```

## 3. Add Delete Button to User Cards

Update user card actions:
```html
<div class="uc-actions">
  <button class="icon-btn" (click)="editUser(user.id)" title="Modifier">
    <svg>...</svg>
  </button>
  <button class="icon-btn danger" (click)="deactivateUser(user.id)" 
          [title]="user.actif ? 'Désactiver' : 'Activer'">
    <svg>...</svg>
  </button>
  <button class="icon-btn danger" (click)="deleteUser(user.id)" title="Supprimer">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <polyline points="3 6 5 6 21 6"/>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
    </svg>
  </button>
</div>
```

## 4. Change Theme from Purple to Blue/White

### Color Replacements:

**Primary Colors:**
- Replace `#7C3AED` (purple) → `#3B82F6` (blue)
- Replace `#8B5CF6` (purple) → `#60A5FA` (light blue)
- Replace `#A78BFA` (light purple) → `#93C5FD` (lighter blue)
- Replace `#F5F3FF` (purple bg) → `#EFF6FF` (blue bg)

**Gradients:**
- Replace `linear-gradient(135deg, #7C3AED, #8B5CF6)` → `linear-gradient(135deg, #3B82F6, #60A5FA)`
- Replace `linear-gradient(135deg, #8B5CF6, #A78BFA)` → `linear-gradient(135deg, #60A5FA, #93C5FD)`

**Role Badge Colors:**
```css
.user-badge.admin {
  background: #EFF6FF;  /* Blue background */
  color: #1E40AF;       /* Dark blue text */
}

.user-badge.employe_qualite {
  background: #ECFDF5;  /* Keep green */
  color: #059669;
}

.user-badge.client {
  background: #F0F9FF;  /* Light blue */
  color: #0284C7;       /* Blue */
}
```

**Button Colors:**
```css
.btn-primary {
  background: linear-gradient(135deg, #3B82F6, #2563EB);
  color: white;
}

.btn-primary:hover {
  background: linear-gradient(135deg, #2563EB, #1D4ED8);
}
```

**Card Hover Effects:**
```css
.user-card:hover {
  border-color: #3B82F6;
  box-shadow: 0 8px 24px rgba(59, 130, 246, 0.15);
}
```

## 5. Modal Styles (Blue/White Theme)

```css
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-card {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  padding: 1.5rem;
  border-bottom: 1px solid #E5E7EB;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #6B7280;
  cursor: pointer;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
}

.modal-close:hover {
  background: #F3F4F6;
  color: #111827;
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #D1D5DB;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #3B82F6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  width: auto;
}

.modal-footer {
  padding: 1.5rem;
  border-top: 1px solid #E5E7EB;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.btn-secondary {
  padding: 0.625rem 1.25rem;
  border: 1px solid #D1D5DB;
  background: white;
  color: #374151;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background: #F9FAFB;
  border-color: #9CA3AF;
}
```

## Testing Checklist

- [ ] Users load from database
- [ ] Click "Nouvel utilisateur" opens modal
- [ ] Can create user with all fields
- [ ] Click edit button opens modal with user data
- [ ] Can update user information
- [ ] Can toggle user active/inactive status
- [ ] Can delete user (with confirmation)
- [ ] Theme is blue/white (no purple)
- [ ] All buttons have proper hover states
- [ ] Modal closes on overlay click
- [ ] Form validation works

## Files to Modify

1. `retours-frontend/src/app/components/admin-panel/admin-panel.component.ts`
   - Add modal properties
   - Update user management methods
   - Add modal template
   - Update CSS colors

## Next Steps

1. Add the modal properties to component class
2. Replace the user management methods
3. Add the modal template to the HTML
4. Update all purple colors to blue
5. Test all user CRUD operations
