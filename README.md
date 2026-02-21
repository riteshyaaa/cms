
# cms project 

. Install shadcn and lucide react icons
. added sidebar component from shadcn library 
. Created Navbar
. Added google auth for authentication 
. Added Prisma 
. Created Schema 


Added Image uploading fearture 
Changes Made:
# 1. Created API Upload Endpoint - route.js
Server-side API route that handles Cloudinary uploads
Uses your Cloudinary credentials from .env
Uploads images to the cms-images folder in Cloudinary
Returns the secure URL of uploaded images
# 2. Updated ImageUpload Component - ImageUpload.jsx
Removed Firebase dependency
Now sends files to the /api/upload endpoint
Added error handling and success feedback
Better async/await flow with proper error management
# 3. Installed Cloudinary Package
Added cloudinary SDK to your dependencies
How it Works:
User selects an image → component sends it to /api/upload
Backend uploads to Cloudinary using your configured credentials
Returns the image URL back to the component
Image URL is passed to the Editor component via the callback