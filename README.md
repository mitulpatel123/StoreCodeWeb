# CodeStore - GitHub-like Code Repository Platform

A personal code repository hosting platform designed specifically for AI tool integration and code crawling. Upload complete project codebases, organize them in repositories, and share via public URLs that AI tools (ChatGPT, Claude, etc.) can crawl for contextual code analysis.

## Features

### Implemented ✅
- **Phase 1 - Core Infrastructure**: Next.js setup, MongoDB models, repository & file APIs
- **Phase 2 - File Management**: File tree browser, syntax highlighting, markdown rendering
- **Phase 3 - Search**: Global search across repositories and file contents
- **Phase 4 - SEO & Crawlability**: Robots.txt, dynamic sitemap, meta tags optimization
- **Phase 5 - Upload Interface**: Create repositories and upload files with folder support
- **Phase 6 - Public/Private Control**: Repository visibility toggle for AI crawling

## Tech Stack

- **Frontend**: Next.js 14+, React, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: MongoDB with Mongoose
- **File Storage**: Local file system
- **Syntax Highlighting**: Prism.js
- **Markdown Rendering**: react-markdown

## Prerequisites

- Node.js 18+ 
- MongoDB 4.4+
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd StoreCodeWeb
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/codestore
   NODE_ENV=development
   UPLOAD_DIR=./uploads
   MAX_FILE_SIZE=104857600
   ```

4. **Start MongoDB**
   ```bash
   # Using MongoDB service
   sudo systemctl start mongod
   
   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
StoreCodeWeb/
├── app/                          # Next.js app directory
│   ├── api/                      # API routes
│   │   ├── repositories/         # Repository endpoints
│   │   └── files/                # File endpoints
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
├── components/                   # React components
│   └── RepositoryList.tsx        # Repository listing component
├── models/                       # Mongoose models
│   ├── Repository.ts
│   ├── File.ts
│   ├── FileVersion.ts
│   └── Tag.ts
├── lib/                          # Utility functions
│   ├── mongodb.ts                # Database connection
│   ├── fileUtils.ts              # File system utilities
│   └── apiResponse.ts            # API response helpers
├── uploads/                      # File storage (gitignored)
└── public/                       # Static assets
```

## API Endpoints

### Repositories

- `GET /api/repositories` - List all repositories
  - Query params: `isPublic`, `tags`, `sort`, `order`
- `POST /api/repositories` - Create new repository
- `GET /api/repositories/:id` - Get repository details
- `PUT /api/repositories/:id` - Update repository
- `DELETE /api/repositories/:id` - Delete repository
- `PATCH /api/repositories/:id/visibility` - Toggle public/private

### Files

- `GET /api/repositories/:repoId/files` - List files in repository
- `POST /api/repositories/:repoId/files` - Upload files (multipart/form-data)
- `GET /api/files/:id` - Get file metadata
- `GET /api/files/:id/content` - Get file content
- `GET /api/files/:id/download` - Download file
- `DELETE /api/files/:id` - Delete file (soft delete)

## Usage

### Creating a Repository

1. Click "New Repository" on the home page
2. Fill in repository details (name, description, tags)
3. Choose public or private visibility
4. Click create

### Uploading Files

1. Navigate to a repository
2. Click "Upload Files"
3. Drag and drop files or folders
4. Files will maintain directory structure
5. Automatic versioning on file updates

### Browsing Code

1. Click on any repository
2. Navigate through the file tree
3. Click files to preview with syntax highlighting
4. Download individual files or entire repository

## Database Schema

### Repository Collection
- name (unique, URL-safe)
- displayName
- description
- isPublic (boolean)
- tags (array)
- fileCount
- totalSize
- timestamps

### File Collection
- repositoryId (ref to Repository)
- filename
- filepath (relative path)
- storagePath (physical path)
- fileExtension
- mimeType
- fileSize
- version
- content (for text files, search indexing)
- isDeleted (soft delete)
- timestamps

### FileVersion Collection
- fileId (ref to File)
- versionNumber
- storagePath
- fileSize
- checksum (SHA-256)
- changeDescription
- timestamp

### Tag Collection
- name (unique)
- color (hex)
- usageCount
- timestamp

## File Storage Structure

```
uploads/
└── {repository_id}/
    ├── current/                  # Current file versions
    │   ├── file1.js
    │   ├── folder/
    │   │   └── file2.ts
    │   └── ...
    └── versions/                 # File version history
        ├── {file_id}_v1
        ├── {file_id}_v2
        └── ...
```

## Development Roadmap

- [x] Phase 1: Core Infrastructure
  - [x] Next.js setup with TypeScript
  - [x] MongoDB models and connection
  - [x] Repository CRUD APIs
  - [x] File upload APIs with versioning
  - [x] Home page with repository listing

- [ ] Phase 2: File Management & Preview
  - [ ] Repository detail page with file tree
  - [ ] File preview with syntax highlighting
  - [ ] Markdown rendering
  - [ ] File download (single and ZIP)

- [ ] Phase 3: Version Control
  - [ ] Version history viewer
  - [ ] Version comparison (diff)
  - [ ] Version restoration

- [ ] Phase 4: Search
  - [ ] Global search
  - [ ] Repository search
  - [ ] File content indexing

- [ ] Phase 5: Organization
  - [ ] Tag management
  - [ ] Tag filtering

- [ ] Phase 6: Access Control
  - [ ] Public/private repositories
  - [ ] Access control middleware

- [ ] Phase 7: SEO & Crawlability
  - [ ] Robots.txt
  - [ ] Dynamic sitemap
  - [ ] Meta tags optimization

- [ ] Phase 8: Testing & Deployment
  - [ ] End-to-end testing
  - [ ] Production deployment

## Deployment

### On Hostinger VPS

1. **Setup Node.js environment**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

2. **Install MongoDB**
   ```bash
   wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
   echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
   sudo apt-get update
   sudo apt-get install -y mongodb-org
   sudo systemctl start mongod
   ```

3. **Clone and build**
   ```bash
   git clone <your-repo>
   cd StoreCodeWeb
   npm install
   npm run build
   ```

4. **Setup PM2**
   ```bash
   npm install -g pm2
   pm2 start npm --name "codestore" -- start
   pm2 save
   pm2 startup
   ```

5. **Configure Nginx (optional)**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Contributing

This is a personal project. Feel free to fork and customize for your needs.

## License

MIT License

## Support

For issues or questions, please create an issue in the repository.

---

**Built with ❤️ for AI-powered code analysis and sharing**
