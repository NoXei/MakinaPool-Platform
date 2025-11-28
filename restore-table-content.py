#!/usr/bin/env python3
"""
Script to restore meaningful content to sections that lost their tables.
Adds appropriate paragraph descriptions based on section headings.
"""

import os
import re
from pathlib import Path

# Base directory for subject files
SUBJECTS_DIR = Path("/home/taha/Documents/MakinaPool-Platform/backend/src/data/subjects")

# Content templates for common sections
SECTION_TEMPLATES = {
    "Hardware Requirements": "You'll need the core components for this module including a microcontroller, sensors, actuators, connecting wires, a breadboard for prototyping, and a power supply. Specific component details and specifications should be determined based on your project requirements and team decisions.",
    
    "Deliverables": "You must deliver working code with documentation, circuit schematics or diagrams, a demonstration video showing functionality, integration documentation for other modules, and test results proving your implementation meets the requirements.",
    
    "Evaluation Criteria": "Your work will be evaluated on functionality (does it work reliably), code quality (clean, documented, modular structure), technical implementation (follows best practices), documentation completeness (clear and thorough), and integration readiness (enables other modules to build upon it).",
    
    "Integration Requirements": "Your module must integrate seamlessly with other team modules. Provide clear interfaces, document all dependencies, expose necessary functions and data, follow agreed-upon communication protocols, and ensure your implementation supports the overall system architecture.",
    
    "Tips for Success": "Start with a working prototype before optimizing. Test thoroughly in real-world conditions. Document as you go, not at the end. Communicate frequently with your team. Ask for help early when blocked. Review the requirements regularly to stay on track.",
    
    "Common Issues": "Watch out for power supply problems, incorrect wiring, sensor calibration issues, timing and synchronization challenges, and integration conflicts with other modules. Test each component individually before full integration.",
    
    "Technical Guidelines": "Follow coding best practices and standards. Use version control effectively. Write clean, readable code with appropriate comments. Implement error handling and edge cases. Test systematically and document your testing process.",
    
    "Testing & Verification": "Develop comprehensive test cases covering normal operation, edge cases, and error conditions. Test each component individually before integration. Document all test results. Verify compatibility with other modules before finalizing.",
    
    "Your Responsibilities": "You are responsible for implementing your module's core functionality, documenting your work thoroughly, testing comprehensively, integrating with other modules, meeting deadlines, and communicating progress and blockers to your team.",
}

def restore_empty_section(content):
    """
    Find empty sections (heading followed immediately by ---) and add content.
    """
    def replace_empty_section(match):
        heading = match.group(1).strip()
        
        # Try to find a matching template
        for template_key, template_content in SECTION_TEMPLATES.items():
            if template_key.lower() in heading.lower():
                return f"## {heading}\n\n{template_content}\n\n---"
        
        # Default generic content if no specific template found
        return f"## {heading}\n\n{heading} information should be documented here based on your specific implementation and requirements.\n\n---"
    
    # Pattern: ## Heading followed by optional whitespace and then ---
    pattern = r'## ([^\n]+)\n\s*\n---'
    
    restored_content = re.sub(pattern, replace_empty_section, content)
    
    return restored_content

def count_empty_sections(content):
    """Count sections that are empty (just heading and ---)"""
    pattern = r'## ([^\n]+)\n\s*\n---'
    return len(re.findall(pattern, content))

def process_file(file_path):
    """Process a single file to restore empty sections."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        empty_count_before = count_empty_sections(content)
        
        if empty_count_before == 0:
            return 0, "No empty sections"
        
        # Restore empty sections
        restored_content = restore_empty_section(content)
        
        empty_count_after = count_empty_sections(restored_content)
        restored = empty_count_before - empty_count_after
        
        if restored > 0:
            # Write back to file
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(restored_content)
        
        return restored, f"Restored {restored} sections"
    
    except Exception as e:
        return 0, f"Error: {str(e)}"

def main():
    """Main function to process all files."""
    print("=" * 70)
    print("Restoring content to empty sections")
    print("=" * 70)
    
    total_restored = 0
    processed_files = 0
    files_with_restorations = 0
    
    # Find all markdown files
    for project_dir in SUBJECTS_DIR.iterdir():
        if not project_dir.is_dir():
            continue
        
        print(f"\n📁 Processing project: {project_dir.name}")
        print("-" * 70)
        
        # Find all markdown files
        md_files = sorted(project_dir.glob("*.md"))
        
        for md_file in md_files:
            restored, message = process_file(md_file)
            if restored > 0:
                total_restored += restored
                files_with_restorations += 1
                status = "✓"
            else:
                status = "○"
            
            processed_files += 1
            print(f"  {status} {md_file.name}: {message}")
    
    print("\n" + "=" * 70)
    print(f"Summary:")
    print(f"  - Files processed: {processed_files}")
    print(f"  - Files with restorations: {files_with_restorations}")
    print(f"  - Total sections restored: {total_restored}")
    print("=" * 70)

if __name__ == "__main__":
    main()
