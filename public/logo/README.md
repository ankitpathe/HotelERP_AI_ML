# Logo Assets Folder

Place your logo files in this directory.

Recommended formats & file names:
- `logo.png` (Recommended: transparent background, 512x512 px or higher)
- `logo.svg` (Vector format for crisp rendering at any resolution)
- `logo-white.png` (For dark backgrounds like AdminSidebar)
- `favicon.ico` or `favicon.png` (For browser tab icon)

### How to use in components:
Because this is inside the `public/` directory, you can reference it directly with root path without importing:
```jsx
<img src="/logo/logo.png" alt="Moliaan Logo" className="w-8 h-8 object-contain" />
```
