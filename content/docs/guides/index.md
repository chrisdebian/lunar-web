---
title: "Guides and How-Tos"
description: "Collection of guides and tutorials for Lunar Linux"
category: "guides"
order: 1
---

This section contains practical guides and tutorials for specific tasks in Lunar Linux. Whether you're installing Lunar in a special configuration, working with specific hardware, or learning about build times, these guides provide detailed step-by-step instructions.

## Installation Guides

### Advanced Installation Methods

Learn alternative installation techniques when standard methods won't work:

- [Writing the ISO to USB](/docs/installation/advanced/no-cd-installation) - Make a bootable USB stick from the ISO
- [Installing Without Network Access](/docs/installation/advanced/no-network-installation) - Get a moonbase and sources onto an offline machine
- [Software RAID](/docs/installation/advanced/software-raid) - Install Lunar on an mdadm RAID array
- [Boot Parameters](/docs/installation/advanced/kernel-parameters) - Pass options to the kernel with GRUB or systemd-boot

### System Configuration

- [Setting up a desktop](/docs/installation/desktop-environments) - X, drivers, desktops, Wayland and display managers
- [Configuring X](/docs/installation/xorg-setup) - Keyboard layouts, touchpads, monitors, NVIDIA and fixing X when it won't start

## Understanding Lunar

### Build and Compilation

- [Understanding Build Times](/docs/guides/build-times) - Estimate compilation times and optimize your workflow

### Package Management

- [Package Management Basics](/docs/package-management/lin-basics) - Learn the lin command
- [Moonbase Overview](/docs/package-management/moonbase) - Understanding Lunar's package repository

## Development Guides

### Module Development

- [Module Basics](/docs/development/module-basics) - Introduction to Lunar modules
- [Module Writing Guide](/docs/development/module-writing) - Create your own modules
- [Module Function Reference](/docs/development/module-functions) - Available functions for module files
- [Module Submission](/docs/development/module-submission) - Contributing modules to Lunar

## Community Contributions

### User Experiences

- [User Reports](/docs/community/user-reports) - Real-world installation experiences and hardware compatibility

## Tips and Best Practices

### General Recommendations

- **Start Simple:** Begin with standard installation before attempting advanced configurations
- **Read the Docs:** Most issues have been solved before - check existing documentation
- **Use the Community:** Join `#lunar` on IRC for real-time help
- **Backup First:** Always maintain current backups before system changes
- **Test in VM:** Try complex procedures in a virtual machine first

### Common Workflows

#### Fresh Installation
1. Download the ISO and check its checksum
2. Write it to a USB stick, or boot it in a virtual machine
3. Follow the installer's menu (it installs the kernel and boot loader for you)
4. After the first boot, update: `lunar update`
5. Set up a desktop if you want one

#### System Maintenance
1. Fetch the latest moonbase: `lin moonbase`
2. See what's out of date: `lvu expired` (it compares your installed modules with the moonbase you have, so fetch it first)
3. Update one module with `lin module-name`, or everything that's out of date with `lunar renew`
4. Reboot if the kernel or a core library was updated

If you don't need to see the list first, `lunar update` fetches the latest moonbase and starts updating right away.

#### Adding New Software
1. Search for package: `lvu search package-name`
2. Check dependencies: `lvu depends package-name`
3. Install: `lin package-name`
4. Configure if needed

## External Resources

### Official Resources

- [Mailing Lists](https://lists.lunar-linux.org/postorius/lists/)
- [IRC Channel: #lunar on Libera.Chat](https://web.libera.chat/#lunar)

### Third-Party Guides

Older Lunar guides around the web often predate systemd and the current installer, so check their commands against these docs before you follow them.

## Contributing Guides

We welcome contributions! If you have successfully completed a complex task or solved an unusual problem, please consider documenting your process:

1. Write your guide clearly with step-by-step instructions
2. Include hardware/software specifications
3. Document any issues encountered and solutions
4. Test your instructions on a fresh system if possible
5. Submit via GitHub pull request or contact the Lunar team

Good guides typically include:

- **Overview:** What problem does this solve?
- **Prerequisites:** What's needed before starting?
- **Step-by-step instructions:** Clear, numbered steps
- **Troubleshooting:** Common issues and solutions
- **See Also:** Related documentation links

## Documentation Status

Some guides reference older Lunar versions or deprecated features. When you encounter such content:

- Check if a newer guide exists
- Verify commands work on current Lunar
- Ask in IRC if unsure about outdated information
- Consider helping update the documentation

## See Also

- [Installation Guide](/docs/installation/installation-guide)
- [FAQ](/docs/faq)
- [Contributing to Lunar](/docs/contributing)
