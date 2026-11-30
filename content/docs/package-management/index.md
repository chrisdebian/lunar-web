---
title: "Package Management"
description: "Managing packages with Lunar's source-based package management system"
category: "package-management"
order: 1
---

Package management is the system for installing, removing, and updating software packages. It's a key component of any operating system, and Lunar Linux's approach is unique among Linux distributions.

## What Makes Lunar Different

Lunar Linux's package management system is distinctive because all applications are compiled directly from source code, rather than installed from pre-compiled binaries. This approach offers several advantages:

- **Optimization:** Software is compiled specifically for your hardware
- **Customization:** Choose exactly which features to include or exclude
- **Transparency:** See exactly what's being installed
- **Flexibility:** Easy to modify or patch packages
- **Currency:** Access to latest upstream sources

## Package Management Tools

Day to day you use three commands, all part of the `lunar` module:

```bash
lin package-name   # Install a package
lunar update       # Fetch the latest moonbase and update everything that's out of date
lvu expired        # List installed packages that are older than your moonbase
```

To see what's out of date before updating, run `lin moonbase` (fetch the latest moonbase only), then `lvu expired`, then `lin package-name` for one package or `lunar renew` for all of them. To rebuild one package from the moonbase you already have, run `lin -c package-name`. To rebuild every installed package, run `lunar rebuild`.

## Core Components

### lin - Package Installation Tool

The primary command for installing packages. See [lin Basics](/docs/package-management/lin-basics) for detailed usage.

### Moonbase - Package Repository

The moonbase is Lunar's package repository, containing module definitions for thousands of software packages. See [Moonbase Overview](/docs/package-management/moonbase) for more information.

### Modules

In Lunar, a "module" is a package definition containing:
- Source download locations
- Build instructions
- Dependency information
- Configuration options

## Comparison to Other Systems

If you're familiar with other package managers:

| System | Installs | Lunar equivalent |
|--------|----------|------------------|
| apt / dpkg (Debian) | binary packages | `lin`, `lunar update` |
| dnf / rpm (Fedora, Red Hat) | binary packages | `lin`, `lunar update` |
| emerge / portage (Gentoo) | from source | `lin`, `lunar update` |
| pacman (Arch) | binary packages | `lin`, `lunar update` |

Lunar is most similar to Gentoo's Portage but with a different philosophy and implementation.

## Getting Started

For new users, start with these guides:

1. [lin Basics](/docs/package-management/lin-basics) - Learn the fundamental commands
2. [Moonbase Overview](/docs/package-management/moonbase) - Understand the package repository
3. [Build Times](/docs/guides/build-times) - Plan your compilation workflow

## See Also

- [Module Development](/docs/development/module-basics)
- [Contributing](/docs/contributing)
- [FAQ](/docs/faq)
