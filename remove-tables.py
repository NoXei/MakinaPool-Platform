#!/usr/bin/env python3
"""
Script to remove all markdown tables from documentation files.
Converts tables to descriptive paragraphs where possible, or removes them entirely.
"""

import os
import re
from pathlib import Path

# Base directory for subject files
SUBJECTS_DIR = Path("/home/taha/Documents/MakinaPool-Platform/backend/src/data/subjects")

def extract_table_content(table_text):
    """Extract meaningful content from a table."""
    lines = table_text.strip().split('\n')
    if len(lines) < 2:
        return None
    
    # Remove separator line (the one with |---|---|)
    lines = [l for l in lines if not re.match(r'^\|[\s\-:|]+\|$', l)]
    
    if not lines:
        return None
    
    # Parse header and rows
    header = [cell.strip() for cell in lines[0].split('|')[1:-1]]
    rows = []
    for line in lines[1:]:
        cells = [cell.strip() for cell in line.split('|')[1:-1]]
        if cells:
            rows.append(cells)
    
    return header, rows

def table_to_text(header, rows):
    """Convert table data to paragraph text."""
    if not rows:
        return ""
    
    # Create descriptive text from table
    descriptions = []
    for row in rows:
        if len(row) >= 2:
            # Join cells with descriptions
            description = " - ".join([f"{row[i]}" for i in range(len(row)) if row[i]])
            if description:
                descriptions.append(description)
    
    if descriptions:
        return ". ".join(descriptions) + "."
    return ""

def remove_tables(content):
    """
    Remove all markdown tables from content.
    Tables start and end with lines containing |
    """
    # Pattern to match complete tables (multiple lines starting with |)
    # This matches from first | line through consecutive | lines
    pattern = r'(?:^\|.+\|$\n?)+'
    
    # Find all tables
    tables = list(re.finditer(pattern, content, flags=re.MULTILINE))
    
    if not tables:
        return content, 0
    
    # Process in reverse to maintain string indices
    cleaned_content = content
    removed_count = 0
    
    for match in reversed(tables):
        table_text = match.group(0)
        # Simply remove the table
        cleaned_content = cleaned_content[:match.start()] + cleaned_content[match.end():]
        removed_count += 1
    
    # Clean up excessive blank lines (more than 2 consecutive)
    cleaned_content = re.sub(r'\n{3,}', '\n\n', cleaned_content)
    
    return cleaned_content, removed_count

def process_file(file_path):
    """Process a single file to remove tables."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Count tables before removal
        table_count_before = len(re.findall(r'(?:^\|.+\|$\n?)+', content, flags=re.MULTILINE))
        
        if table_count_before == 0:
            return 0, "No tables found"
        
        # Remove tables
        cleaned_content, removed = remove_tables(content)
        
        # Write back to file
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(cleaned_content)
        
        return removed, f"Removed {removed} tables"
    
    except Exception as e:
        return 0, f"Error: {str(e)}"

def main():
    """Main function to process all files."""
    print("=" * 70)
    print("Removing tables from documentation files")
    print("=" * 70)
    
    total_removed = 0
    processed_files = 0
    files_with_tables = 0
    
    # Find all markdown files
    for project_dir in SUBJECTS_DIR.iterdir():
        if not project_dir.is_dir():
            continue
        
        print(f"\n📁 Processing project: {project_dir.name}")
        print("-" * 70)
        
        # Find all markdown files
        md_files = sorted(project_dir.glob("*.md"))
        
        for md_file in md_files:
            removed, message = process_file(md_file)
            if removed > 0:
                total_removed += removed
                files_with_tables += 1
                status = "✓"
            else:
                status = "○"
            
            processed_files += 1
            print(f"  {status} {md_file.name}: {message}")
    
    print("\n" + "=" * 70)
    print(f"Summary:")
    print(f"  - Files processed: {processed_files}")
    print(f"  - Files with tables: {files_with_tables}")
    print(f"  - Total tables removed: {total_removed}")
    print("=" * 70)

if __name__ == "__main__":
    main()
