#!/usr/bin/env python3
"""
Script to remove all code blocks (```) from module markdown files.
Preserves all other content including headings, paragraphs, lists, etc.
"""

import os
import re
from pathlib import Path

# Base directory for subject files
SUBJECTS_DIR = Path("/home/taha/Documents/MakinaPool-Platform/backend/src/data/subjects")

def remove_code_blocks(content):
    """
    Remove all code blocks from markdown content.
    Handles both ``` and ```language syntax.
    """
    # Pattern to match code blocks: ``` or ```language until closing ```
    # Using DOTALL flag to match across newlines
    # More flexible pattern that handles various formats
    pattern = r'```[a-zA-Z0-9]*.*?```'
    
    # Remove all code blocks
    cleaned_content = re.sub(pattern, '', content, flags=re.DOTALL)
    
    # Also remove any standalone ``` markers that might remain
    cleaned_content = re.sub(r'^```.*$', '', cleaned_content, flags=re.MULTILINE)
    
    # Clean up excessive blank lines (more than 2 consecutive)
    cleaned_content = re.sub(r'\n{3,}', '\n\n', cleaned_content)
    
    return cleaned_content

def process_module_file(file_path):
    """Process a single module file to remove code blocks."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Count code blocks before removal
        code_blocks_before = content.count('```') // 2
        
        if code_blocks_before == 0:
            return 0, "No code blocks found"
        
        # Remove code blocks
        cleaned_content = remove_code_blocks(content)
        
        # Count code blocks after removal
        code_blocks_after = cleaned_content.count('```') // 2
        
        # Write back to file
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(cleaned_content)
        
        removed = code_blocks_before - code_blocks_after
        return removed, f"Removed {removed} code blocks"
    
    except Exception as e:
        return 0, f"Error: {str(e)}"

def main():
    """Main function to process all module files."""
    print("=" * 70)
    print("Removing code blocks from module files")
    print("=" * 70)
    
    total_removed = 0
    processed_files = 0
    
    # Find all module files (01-*.md through 06-*.md)
    for project_dir in SUBJECTS_DIR.iterdir():
        if not project_dir.is_dir():
            continue
        
        print(f"\n📁 Processing project: {project_dir.name}")
        print("-" * 70)
        
        # Find module files (01-06)
        module_files = sorted(project_dir.glob("0[1-6]-*.md"))
        
        for module_file in module_files:
            removed, message = process_module_file(module_file)
            total_removed += removed
            processed_files += 1
            
            status = "✓" if removed > 0 else "○"
            print(f"  {status} {module_file.name}: {message}")
    
    print("\n" + "=" * 70)
    print(f"Summary:")
    print(f"  - Files processed: {processed_files}")
    print(f"  - Total code blocks removed: {total_removed}")
    print("=" * 70)

if __name__ == "__main__":
    main()
