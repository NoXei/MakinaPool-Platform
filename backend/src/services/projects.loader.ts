import pool from '../config/database';
import fs from 'fs';
import path from 'path';

interface ModuleDefinition {
  title: string;
  description_file_path: string;
  display_order: number;
}

interface ProjectDefinition {
  id: string;
  title: string;
  description: string;
  subject_markdown_file?: string;  // Path to overview markdown file
  subject_markdown?: string;       // Legacy inline markdown
  star_reward?: number;
  modules?: ModuleDefinition[];
}

/**
 * Read markdown content from a file path
 */
function readMarkdownFile(relativePath: string): string {
  const dataDir = path.join(__dirname, '../../src/data');
  const filePath = path.join(dataDir, relativePath);
  
  if (fs.existsSync(filePath)) {
    return fs.readFileSync(filePath, 'utf-8');
  }
  
  console.warn(`⚠️  Markdown file not found: ${filePath}`);
  return '';
}

/**
 * Load projects from JSON file into database
 * This ensures projects are always available even after volume loss
 * Run this on application startup
 */
export async function loadProjectDefinitions(): Promise<void> {
  try {
    // In production, __dirname is /app/dist/services, so we need to go up to /app
    const projectsPath = path.join(__dirname, '../../src/data/projects.json');
    
    if (!fs.existsSync(projectsPath)) {
      console.log('⚠️  No projects.json found, skipping project loading');
      console.log(`   Looked in: ${projectsPath}`);
      return;
    }

    const projectsData = fs.readFileSync(projectsPath, 'utf-8');
    const projects: ProjectDefinition[] = JSON.parse(projectsData);

    console.log(`📦 Loading ${projects.length} project definition(s)...`);

    for (const project of projects) {
      // Read subject_markdown from file if subject_markdown_file is specified
      let subjectMarkdown = project.subject_markdown || '';
      if (project.subject_markdown_file) {
        subjectMarkdown = readMarkdownFile(project.subject_markdown_file);
        console.log(`  📄 Loaded overview from: ${project.subject_markdown_file}`);
      }
      
      // Use INSERT ... ON CONFLICT to make this idempotent
      // This will insert if not exists, or update if exists (preserving created_at)
      await pool.query(
        `INSERT INTO projects (id, title, description, subject_markdown, star_reward, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         ON CONFLICT (id) 
         DO UPDATE SET 
           title = EXCLUDED.title,
           description = EXCLUDED.description,
           subject_markdown = EXCLUDED.subject_markdown,
           star_reward = EXCLUDED.star_reward,
           updated_at = CURRENT_TIMESTAMP`,
        [project.id, project.title, project.description, subjectMarkdown, project.star_reward || 0]
      );
      
      console.log(`  ✓ Loaded project: ${project.title}`);
    }

    console.log('✅ Project definitions loaded successfully');
  } catch (error) {
    console.error('❌ Error loading project definitions:', error);
    // Don't throw - allow app to start even if project loading fails
  }
}
