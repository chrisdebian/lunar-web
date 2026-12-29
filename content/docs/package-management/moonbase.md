---
title: "Moonbase"
description: "Understanding Lunar Linux's package repository structure and organization"
category: "package-management"
tags: ["moonbase", "modules", "sections", "repository"]
lastUpdated: 2026-12-29
order: 2
---

The moonbase is the complete collection of all the software packages (modules) that Lunar Linux offers its users. It is organized in a hierarchical structure of directories and files, usually found on the user's system at `/var/lib/lunar/moonbase`.

Generically speaking, the moonbase is just a directory with subdirectories and files inside it.

The modules are developed in git repositories on [GitHub](https://github.com/lunar-linux): [moonbase-core](https://github.com/lunar-linux/moonbase-core) holds the base system, [moonbase-other](https://github.com/lunar-linux/moonbase-other) most other modules, [moonbase-xorg](https://github.com/lunar-linux/moonbase-xorg) the X.Org display server, and five more hold desktop environments. The moonbase you download combines them into one tree, so which repository a module comes from only matters when you want to change it or report a problem: [Contributing to Lunar](/docs/contributing) lists them all and says where each kind of change goes.

## Sections

The moonbase's first level of structure and organization is a **section**. A section is a name that serves to classify and organize a group of modules into logical partitions.

Each section is simply a subdirectory that resides right below the root of the moonbase or inside another section. Sections can also be nested in other sections.

### Special Sections

There are two sections of special significance:

#### zbeta

Contains modules that are:
- Track development versions rather than releases
- Can't be tested extensively by the Lunar team, because of hardware or other constraints

These modules cannot be guaranteed to work at all times on all hardware.

#### zlocal

Where users can:
- Develop their own modules
- Copy and edit existing moonbase modules without risk of them being overwritten next time the moonbase is updated

This is your personal workspace for module development and customization.

## Modules

Modules sit in a section directory. A module consists of a directory with specific files and other directories that are not sections. These subdirectories represent a single module that "belongs" to that section of the moonbase.

A module, to be a bit simplistic, is a set of "instructions" to perform a task - namely, instructions to compile and then install what was compiled onto the user's filesystem.

### Example

If we had a module named FooGame that was located in the "games" section of the moonbase, we would find a directory called FooGame at:

```
/var/lib/lunar/moonbase/other/games/FooGame
```

## Summary

To summarize:
- Installable software packages are called **modules**
- The collection of all modules is called the **moonbase**
- The moonbase is simply a directory containing logical **sections** (subdirectories)
- Sections, in turn, contain the **module** directories

### Structure Diagram

```
Moonbase
\--section
   |--section
   |  \--module
   |     \-- files
   \--module
      \-- files
```

## Viewing and Browsing

You can explore the moonbase structure using several methods:

### Command Line

```bash
# List all sections
ls /var/lib/lunar/moonbase/

# List modules in a specific section
ls /var/lib/lunar/moonbase/other/games/

# View all modules in a section
lvu section other/games

# Search module names
lvu apropos keyword

# Search module descriptions
lvu search keyword
```

### Web Interface

Browse every module, with its version, description and dependencies, on the [Modules](/modules) page.

## Updating the Moonbase

The moonbase should be updated regularly to get the latest module definitions:

```bash
# Fetch the latest moonbase, then update everything that's out of date
lunar update

# Only fetch the latest moonbase, without updating anything
lin moonbase
```

This downloads the latest module definitions from the Lunar Linux servers, ensuring you have access to the newest versions of software packages.

## Related Topics

- [Module Basics](/docs/development/module-basics) - Learn how modules are structured
- [Lin Basics](/docs/package-management/lin-basics) - Using the package installer
- [Module Submission](/docs/development/module-submission) - Contributing your own modules
