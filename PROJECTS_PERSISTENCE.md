# Project Persistence Strategy

This platform uses a **configuration-based approach** for project definitions to ensure they survive database volume loss or resets.

## How It Works

### 1. Projects as Configuration
Projects are defined in `backend/src/data/projects.json` as version-controlled configuration files. This ensures:
- **Version control**: Projects are tracked in Git
- **Disaster recovery**: Projects survive volume deletion
- **Easy updates**: Edit JSON file and restart backend
- **Idempotent loading**: Safe to run multiple times

### 2. Automatic Loading
On backend startup, projects from `projects.json` are automatically loaded into the database:
- If project exists (by ID): Updates title, description, markdown, and star reward
- If project doesn't exist: Inserts new project
- Preserves user-created projects (those with `created_by` field)

### 3. Project Structure
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "title": "Project Title",
    "description": "Short description",
    "subject_markdown": "# Full project description...",
    "star_reward": 5
  }
]
```

**Required fields:**
- `id`: UUID (use https://www.uuidgenerator.net/ to generate)
- `title`: Project name
- `description`: Brief summary
- `subject_markdown`: Full project specification in Markdown
- `star_reward`: Stars awarded upon completion

## Management Commands

### Load Projects
```bash
./projects.sh load
```
Restarts backend to trigger project loading from JSON file.

### Export Projects
```bash
./projects.sh export
```
Exports current database projects (system projects only) to `projects_export.json`.

### Validate JSON
```bash
./projects.sh validate
```
Checks if `projects.json` has valid JSON format and required fields.

## Adding New Projects

1. **Generate UUID**
   ```bash
   # Linux/Mac
   uuidgen | tr '[:upper:]' '[:lower:]'
   
   # Or use online generator
   # https://www.uuidgenerator.net/
   ```

2. **Edit projects.json**
   ```bash
   nano backend/src/data/projects.json
   ```

3. **Validate**
   ```bash
   ./projects.sh validate
   ```

4. **Load into database**
   ```bash
   ./projects.sh load
   # Or restart backend
   docker-compose restart backend
   ```

## Disaster Recovery

If the database volume is deleted:

1. Recreate volume and start containers:
   ```bash
   docker-compose up -d
   ```

2. Projects are automatically restored from `projects.json` on backend startup

3. User data (submissions, accounts) is lost unless you have backups:
   ```bash
   # Restore from backup
   ./db.sh restore backup_YYYYMMDD_HHMMSS.sql
   ```

## Best Practices

### ✅ DO:
- Keep `projects.json` in version control
- Use UUIDs for project IDs
- Update projects by editing JSON and restarting backend
- Create regular database backups with `./db.sh backup`

### ❌ DON'T:
- Don't manually insert system projects via SQL
- Don't change project IDs once created (breaks submissions)
- Don't delete `projects.json`
- Don't store large files in subject_markdown (use external links)

## Example Workflow

### Adding a new project:
```bash
# 1. Generate UUID
NEW_ID=$(uuidgen | tr '[:upper:]' '[:lower:]')
echo "New project ID: $NEW_ID"

# 2. Add to projects.json
# (edit file manually)

# 3. Validate
./projects.sh validate

# 4. Load
./projects.sh load
```

### Recovering from volume loss:
```bash
# 1. Stop and remove volumes
docker-compose down -v

# 2. Start fresh
docker-compose up -d

# 3. Projects automatically restored from JSON
# 4. Restore user data from backup
./db.sh restore backup_20241122_153000.sql
```

## Architecture Diagram

```
┌─────────────────────┐
│  projects.json      │  ← Version controlled, source of truth
│  (Git tracked)      │
└──────────┬──────────┘
           │
           │ Backend startup
           ↓
┌─────────────────────┐
│  projects.loader.ts │  ← Loads/updates projects
│  (Auto-run)         │
└──────────┬──────────┘
           │
           │ INSERT ... ON CONFLICT
           ↓
┌─────────────────────┐
│  PostgreSQL         │  ← Database (may lose volume)
│  projects table     │
└─────────────────────┘
```

## Migration from seed.sql

If you have projects in `seed.sql`:

1. **Export them first:**
   ```bash
   ./projects.sh export
   ```

2. **Copy to projects.json:**
   ```bash
   cp backend/src/data/projects_export.json backend/src/data/projects.json
   ```

3. **Remove project inserts from seed.sql**
   (Keep user seeds if needed for development)

4. **Restart backend to test:**
   ```bash
   docker-compose restart backend
   ```
