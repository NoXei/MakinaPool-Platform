import pool from '../config/database';
import projectsData from '../data/projects.json';
import * as fs from 'fs';
import * as path from 'path';

interface ModuleData {
  title: string;
  description_file_path: string;
  display_order: number;
}

interface ProjectData {
  id: string;
  title: string;
  modules?: ModuleData[];
}

export async function loadModules(): Promise<void> {
  console.log('🔄 Loading modules from projects.json...');

  try {
    const projects: ProjectData[] = projectsData as ProjectData[];
    let totalModulesLoaded = 0;
    let filesNotFound: string[] = [];

    for (const project of projects) {
      if (!project.modules || project.modules.length === 0) {
        console.warn(`⚠️  Project "${project.title}" has no modules defined`);
        continue;
      }

      for (const module of project.modules) {
        // Verify markdown file exists
        // In production, __dirname is /app/dist/services, so we need to go up to /app
        // and then access src/data
        const filePath = path.join(
          __dirname,
          '../../src/data',
          module.description_file_path
        );

        if (!fs.existsSync(filePath)) {
          filesNotFound.push(module.description_file_path);
          console.warn(`⚠️  Module markdown file not found: ${filePath}`);
        }

        // Insert or update module
        try {
          await pool.query(
            `INSERT INTO modules (project_id, title, description_file_path, star_reward, display_order, created_at, updated_at)
             VALUES ($1, $2, $3, 1, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
             ON CONFLICT (project_id, display_order)
             DO UPDATE SET
               title = EXCLUDED.title,
               description_file_path = EXCLUDED.description_file_path,
               updated_at = CURRENT_TIMESTAMP`,
            [project.id, module.title, module.description_file_path, module.display_order]
          );

          totalModulesLoaded++;
        } catch (error) {
          console.error(`❌ Failed to load module "${module.title}" for project "${project.title}":`, error);
        }
      }
    }

    console.log(`✅ Successfully loaded ${totalModulesLoaded} modules from ${projects.length} projects`);

    if (filesNotFound.length > 0) {
      console.warn(`⚠️  ${filesNotFound.length} markdown files not found:`);
      filesNotFound.forEach((file) => console.warn(`   - ${file}`));
    }

    // Get statistics
    const stats = await pool.query(`
      SELECT 
        COUNT(DISTINCT project_id) as projects_with_modules,
        COUNT(*) as total_modules
      FROM modules
    `);

    console.log(`📊 Database statistics: ${stats.rows[0].total_modules} modules across ${stats.rows[0].projects_with_modules} projects`);
  } catch (error) {
    console.error('❌ Error loading modules:', error);
    throw error;
  }
}
