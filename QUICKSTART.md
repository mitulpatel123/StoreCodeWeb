# Quick Start Guide - CodeStore

## Prerequisites
- Node.js 18 or higher installed
- MongoDB 4.4 or higher installed and running
- At least 1GB free disk space

## Installation Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
Create a `.env.local` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/codestore
NODE_ENV=development
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=104857600
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 3. Start MongoDB
```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Linux with systemd
sudo systemctl start mongod

# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 4. Run Development Server
```bash
npm run dev
```

### 5. Open Your Browser
Navigate to [http://localhost:3000](http://localhost:3000)

## First Steps

### Create Your First Repository
1. Click **"New Repository"** on the home page
2. Fill in the repository details:
   - **Repository Name**: `my-first-repo` (lowercase, hyphens, underscores only)
   - **Display Name**: `My First Repository`
   - **Description**: Brief description of your project
   - **Tags**: `react, typescript` (comma-separated)
   - **Public**: Check this box to make it crawlable by AI tools
3. Click **"Create Repository"**

### Upload Files
1. After creating the repository, you'll see the upload page
2. Click **"Select Files or Folder"** to choose:
   - Multiple individual files, OR
   - An entire folder (maintains directory structure)
3. Click **"Upload Files"**
4. Wait for the upload to complete
5. You'll be redirected to your repository page

### Browse Your Code
1. From the repository page, you'll see the file tree
2. Click on folders to expand them
3. Click on files to view them with:
   - Syntax highlighting for code
   - Rendered preview for markdown
   - Image preview for images
4. Use the **Copy** button to copy code to clipboard
5. Use the **Download** button to download files

### Make It Public for AI Tools
1. Navigate to your repository
2. Click the **"Make Public"** button in the header
3. Share the repository URL with ChatGPT, Claude, or other AI tools
4. The AI can now access all your files and provide contextual help

### Search Your Repositories
1. Click **"Search"** in the top navigation
2. Enter your search query
3. Results show matching files from all public repositories
4. Click any result to view the file

## Testing the Platform

### Test File Upload
```bash
# Create a test directory
mkdir test-project
cd test-project

# Create some test files
echo "# Test Project" > README.md
echo "console.log('Hello World')" > index.js
mkdir src
echo "export const greeting = 'Hello'" > src/utils.js

# Go back to CodeStore and upload this folder
```

### Test Search
1. Upload the test project as a public repository
2. Go to the search page
3. Search for "Hello" or "greeting"
4. You should see results from your uploaded files

### Test AI Integration
1. Create a public repository with your code
2. Get the repository URL (e.g., `http://localhost:3000/repositories/[id]`)
3. Share it with ChatGPT with a prompt like:
   ```
   Please analyze the code in this repository: http://localhost:3000/repositories/[id]
   Review the architecture and suggest improvements.
   ```

## Common Operations

### View All Repositories
- Go to the home page: `/`
- Use filters to show only public or private repos
- Sort by name, date, or file count

### Download a Single File
1. Navigate to the file viewer
2. Click the **"Download"** button
3. The file will download to your default downloads folder

### Toggle Repository Visibility
1. Go to the repository page
2. Click **"Make Public"** or **"Make Private"**
3. Public repos appear in search and sitemap
4. Private repos are hidden from search and AI crawlers

### Delete a Repository
Currently requires API call:
```bash
curl -X DELETE http://localhost:3000/api/repositories/[repository-id]
```

### Update Repository Details
Currently requires API call:
```bash
curl -X PUT http://localhost:3000/api/repositories/[repository-id] \
  -H "Content-Type: application/json" \
  -d '{"description": "Updated description", "tags": ["new", "tags"]}'
```

## Production Deployment

### Build for Production
```bash
npm run build
npm start
```

### Using PM2
```bash
# Install PM2 globally
npm install -g pm2

# Start the application
pm2 start npm --name "codestore" -- start

# Save PM2 configuration
pm2 save

# Setup auto-start on boot
pm2 startup
```

### Environment Variables for Production
Update `.env.local`:
```env
MONGODB_URI=mongodb://your-mongodb-server:27017/codestore
NODE_ENV=production
UPLOAD_DIR=/var/www/codestore/uploads
NEXT_PUBLIC_BASE_URL=https://your-domain.com
```

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Make sure MongoDB is running
```bash
# Check MongoDB status
sudo systemctl status mongod

# Start MongoDB
sudo systemctl start mongod
```

### File Upload Fails
**Possible Causes**:
1. Disk space full - Check available space
2. Permissions issue - Ensure app can write to `/uploads`
3. File size too large - Currently no limit, but check server config

**Solution**: Check logs and ensure upload directory is writable

### Syntax Highlighting Not Working
**Solution**: This is client-side, ensure JavaScript is enabled in browser

### Search Returns No Results
**Possible Causes**:
1. Repository is private (search only works on public repos)
2. File content not indexed (only text files are indexed)

**Solution**: Make repository public and ensure files are text-based

## API Endpoints Reference

### Create Repository
```bash
POST /api/repositories
Content-Type: application/json

{
  "name": "my-repo",
  "displayName": "My Repository",
  "description": "A test repository",
  "isPublic": true,
  "tags": ["javascript", "react"]
}
```

### Upload Files
```bash
POST /api/repositories/{repoId}/files
Content-Type: multipart/form-data

files: [File, File, ...]
paths: [path1, path2, ...]
```

### Search
```bash
GET /api/search?query=hello&limit=50
```

### Get Repository
```bash
GET /api/repositories/{repoId}
```

### Toggle Visibility
```bash
PATCH /api/repositories/{repoId}/visibility
Content-Type: application/json

{
  "isPublic": true
}
```

## Next Steps

1. **Customize Styling**: Edit `app/globals.css` to change colors and themes
2. **Add More Features**: Extend with version history UI, tag management, etc.
3. **Deploy to Production**: Follow deployment guide in README.md
4. **Integrate with CI/CD**: Automate uploads from your build pipeline
5. **Share with AI Tools**: Start using public repos with ChatGPT/Claude

## Getting Help

- Check `README.md` for detailed documentation
- Review `IMPLEMENTATION_SUMMARY.md` for technical details
- Inspect API responses for error messages
- Check browser console for client-side errors
- Review server logs for backend issues

---

**Happy Coding! 🚀**
