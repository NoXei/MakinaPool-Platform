-- Seed data for testing
-- Insert test projects

-- Get or create an admin user for the created_by field
-- If you don't have an admin yet, this will be NULL

INSERT INTO projects (title, description, subject_markdown, star_reward) VALUES
('Libft', 'Your first C library - fundamental functions implementation', 
'# Libft - Your First C Library

## Overview
This project is about creating your own library of fundamental C functions that you will use throughout your curriculum.

## Mandatory Part

### Part 1 - Libc functions
Implement the following functions with the same prototypes and behaviors as their libc counterparts:
- `ft_isalpha` - Check if character is alphabetic
- `ft_isdigit` - Check if character is digit
- `ft_isalnum` - Check if character is alphanumeric
- `ft_isascii` - Check if character is ASCII
- `ft_isprint` - Check if character is printable
- `ft_strlen` - Calculate string length
- `ft_memset` - Fill memory with constant byte
- `ft_bzero` - Zero out memory
- `ft_memcpy` - Copy memory area
- `ft_memmove` - Copy memory area (handles overlap)

### Part 2 - Additional functions
- `ft_substr` - Extract substring from string
- `ft_strjoin` - Concatenate two strings
- `ft_strtrim` - Trim characters from beginning and end
- `ft_split` - Split string by delimiter
- `ft_itoa` - Convert integer to string
- `ft_strmapi` - Apply function to each character
- `ft_striteri` - Apply function to each character with index
- `ft_putchar_fd` - Output character to file descriptor
- `ft_putstr_fd` - Output string to file descriptor
- `ft_putendl_fd` - Output string with newline to file descriptor
- `ft_putnbr_fd` - Output integer to file descriptor

## Requirements
- Makefile with rules: `all`, `clean`, `fclean`, `re`
- Compile with `-Wall -Wextra -Werror`
- No memory leaks
- Header file: `libft.h`

## Bonus Part
Implement linked list functions:
- `ft_lstnew` - Create new list element
- `ft_lstadd_front` - Add element at beginning
- `ft_lstsize` - Count list elements
- `ft_lstlast` - Return last element
- `ft_lstadd_back` - Add element at end
- `ft_lstdelone` - Delete element
- `ft_lstclear` - Delete and free list
- `ft_lstiter` - Iterate through list
- `ft_lstmap` - Apply function and create new list

Good luck! 🚀', 3),

('ft_printf', 'Recode the printf function from libc', 
'# ft_printf

## Description
Recode the `printf()` function from libc. This will be a great exercise to learn about variadic functions in C.

## Mandatory Part
Implement `ft_printf()` with the following conversions:
- `%c` - Print a single character
- `%s` - Print a string
- `%p` - Print pointer in hexadecimal format
- `%d` - Print decimal (base 10) number
- `%i` - Print integer in base 10
- `%u` - Print unsigned decimal number
- `%x` - Print hexadecimal (base 16) lowercase
- `%X` - Print hexadecimal (base 16) uppercase
- `%%` - Print percent sign

## Requirements
- Implement the variadic function using `<stdarg.h>`
- Do not implement buffer management
- Use write() for output
- Makefile with rules: `all`, `clean`, `fclean`, `re`
- Cannot use `printf()` or any similar function

## Testing
Make sure to test:
- NULL strings
- NULL pointers
- Maximum/minimum int values
- Multiple conversions in one call
- Return value matches original printf

Your function should return the total number of characters printed.', 5),

('get_next_line', 'Function that returns a line read from a file descriptor', 
'# get_next_line

## Description
Write a function that returns a line ending with a newline, read from a file descriptor.

## Function Prototype
```c
char *get_next_line(int fd);
```

## Requirements
- Reading from a file descriptor returns the line including the `\n`
- Repeated calls read the file line by line
- Return NULL when there is nothing else to read or an error occurs
- Must work with both files and standard input
- The returned line includes the terminating `\n` except for EOF without `\n`
- Header file: `get_next_line.h`
- Compile with `-D BUFFER_SIZE=xx` flag

## Files
- `get_next_line.c`
- `get_next_line_utils.c`
- `get_next_line.h`

## Compilation
```bash
gcc -Wall -Wextra -Werror -D BUFFER_SIZE=42 get_next_line.c get_next_line_utils.c
```

## Bonus Part
- Use only one static variable
- Manage multiple file descriptors simultaneously

## Tips
- Think about what happens when BUFFER_SIZE is very large or very small
- Handle edge cases: empty files, no newline at EOF, etc.
- Test with different BUFFER_SIZE values', 4),

('Born2beroot', 'System administration and virtualization basics', 
'# Born2beroot

## Description
This project aims to introduce you to the wonderful world of virtualization and system administration.

## Mandatory Part
Create a virtual machine with the following:

### Setup
- Use VirtualBox (or UTM if VirtualBox is unavailable)
- Debian (latest stable) or Rocky Linux
- Encrypted partitions using LVM
- SSH service on port 4242 only
- UFW firewall (or firewalld for Rocky)
- Hostname: your_login42
- Strong password policy
- Sudo with strict rules

### Password Policy
- Expire every 30 days
- Minimum 2 days before modification
- Warning 7 days before expiration
- Minimum 10 characters
- Uppercase, lowercase, and digit required
- No more than 3 consecutive identical characters
- Cannot contain username
- At least 7 characters not in previous password (for non-root)

### Sudo Configuration
- Limited to 3 authentication attempts
- Custom error message for wrong password
- Log all sudo commands to `/var/log/sudo/`
- TTY mode enabled
- Restricted paths for security

### Monitoring Script
Create `monitoring.sh` that displays every 10 minutes:
- OS architecture and kernel version
- Physical and virtual processors
- RAM usage
- Disk usage
- CPU load
- Last boot date and time
- LVM status
- Active connections
- Number of users
- IPv4 and MAC address
- Number of sudo commands executed

## Defense
Be prepared to:
- Explain how your VM works
- Explain the differences between apt and aptitude
- Explain what SELinux or AppArmor is
- Create a new user and assign to group
- Explain password policy
- Create and configure new partition
- Explain how sudo works and show configuration', 2),

('push_swap', 'Sorting algorithm project with two stacks', 
'# push_swap

## Description
Sort data on a stack with a limited set of instructions, using the lowest possible number of actions.

## The Game
You have 2 stacks named `a` and `b`:
- Stack `a` contains a random number of positive and/or negative integers
- Stack `b` is empty
- Goal: Sort stack `a` in ascending order

## Available Operations
- `sa` - Swap first 2 elements of stack a
- `sb` - Swap first 2 elements of stack b
- `ss` - sa and sb at the same time
- `pa` - Push first element of b to a
- `pb` - Push first element of a to b
- `ra` - Rotate stack a (first element becomes last)
- `rb` - Rotate stack b
- `rr` - ra and rb at the same time
- `rra` - Reverse rotate a (last becomes first)
- `rrb` - Reverse rotate b
- `rrr` - rra and rrb at the same time

## Requirements
- Program name: `push_swap`
- Takes as argument integers to sort
- Displays the instructions to sort the stack
- Must handle errors (non-numeric, duplicates, etc.)

## Grading
Number of actions for sorting:
- 3 numbers: max 3 actions
- 5 numbers: max 12 actions
- 100 numbers: max 700 actions (5 points), max 900 actions (4 points)
- 500 numbers: max 5500 actions (5 points), max 7000 actions (4 points)

## Bonus
Create a checker program that:
- Reads instructions from stdin
- Executes them on the stack
- Displays "OK" if sorted, "KO" if not
- "Error" if instructions are invalid', 6),

('so_long', 'Small 2D game using MiniLibX', 
'# so_long

## Description
This project is a small 2D game where you will learn about textures, sprites, and basic gameplay elements using MiniLibX.

## Game Rules
- Player''s goal: Collect all collectibles and escape through exit
- W/A/S/D keys to move
- Display move count in terminal
- 2D view (top-down or profile)
- Must be playable

## Map Requirements
- Composed of 5 components:
  - `0` - Empty space
  - `1` - Wall
  - `C` - Collectible
  - `E` - Exit
  - `P` - Player starting position
- Map must be rectangular and surrounded by walls
- Must have a valid path to complete
- At least 1 exit, 1 collectible, 1 starting position
- File extension: `.ber`

## Mandatory Part
- Use MiniLibX
- Makefile with rules
- Window management (minimize, close, etc.)
- ESC closes window properly
- Textures must be in XPM format
- Display move count in terminal

## Error Handling
Program must exit cleanly on:
- Invalid map (not rectangular, no valid path, etc.)
- Memory allocation failures
- Any other error

## Bonus Ideas
- Animated sprites
- Display move count on screen
- Add enemies (lose on contact)
- Add more game mechanics', 4);
