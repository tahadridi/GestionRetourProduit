# Color Replacement Guide - Purple to Blue Theme

## Quick Find & Replace in VS Code

Use VS Code's Find & Replace (Ctrl+H) in the admin-panel.component.ts file:

### Primary Purple → Blue
1. Find: `#6366F1` Replace with: `#3B82F6` (Indigo → Blue)
2. Find: `#818CF8` Replace with: `#60A5FA` (Light Indigo → Light Blue)
3. Find: `#4F46E5` Replace with: `#2563EB` (Dark Indigo → Dark Blue)
4. Find: `#4338CA` Replace with: `#1D4ED8` (Darker Indigo → Darker Blue)

### Background Colors
5. Find: `#EEF2FF` Replace with: `#EFF6FF` (Indigo BG → Blue BG)
6. Find: `#E0E7FF` Replace with: `#DBEAFE` (Light Indigo BG → Light Blue BG)

### Gradients
7. Find: `linear-gradient(135deg, #6366F1, #818CF8)` 
   Replace with: `linear-gradient(135deg, #3B82F6, #60A5FA)`

8. Find: `linear-gradient(135deg, #6366F1 0%, #4F46E5 50%, #4338CA 100%)`
   Replace with: `linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1D4ED8 100%)`

### Keep These Colors (Don't Change)
- `#14B8A6` (Teal/Green - for success/quality)
- `#EC4899` (Pink - for clients)
- `#EF4444` (Red - for danger/errors)
- `#6B7280` (Gray - for neutral)

## Manual Verification Needed

After find & replace, verify these sections look good:

1. **Sidebar active state** - Should be blue
2. **Welcome card gradient** - Should be blue gradient
3. **Chart lines** - Primary line should be blue
4. **User avatars (active)** - Should have blue gradient
5. **Buttons** - Primary buttons should be blue
6. **Product badges** - Code badge should be blue
7. **Loading spinner** - Border should be blue

## Color Palette Reference

### New Blue Theme:
- **Primary**: #3B82F6 (Blue 500)
- **Light**: #60A5FA (Blue 400)
- **Dark**: #2563EB (Blue 600)
- **Darker**: #1D4ED8 (Blue 700)
- **Background**: #EFF6FF (Blue 50)
- **Light BG**: #DBEAFE (Blue 100)

### Accent Colors (Keep):
- **Success/Quality**: #14B8A6 (Teal 500)
- **Client/Info**: #EC4899 (Pink 500)
- **Danger**: #EF4444 (Red 500)
- **Neutral**: #6B7280 (Gray 500)

## Testing

After replacement, test:
- [ ] Sidebar looks blue when items are active
- [ ] Welcome card has blue gradient
- [ ] Charts show blue lines
- [ ] User cards have blue accents when active
- [ ] Buttons are blue
- [ ] Modal has blue focus states
- [ ] No purple colors remain

## Alternative: Automated Script

If you prefer, I can create a Node.js script to do all replacements automatically.
