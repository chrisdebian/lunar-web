---
title: "User Reports and Success Stories"
description: "Real-world experiences installing and running Lunar Linux on various hardware"
category: "community"
tags: ["community", "hardware", "compatibility", "success-stories"]
order: 1
---

This page collects reports from Lunar Linux users about their installation experiences, hardware compatibility, and system configurations. These real-world accounts provide valuable insights for new users considering Lunar and help the community understand which hardware works well.

## About User Reports

We encourage all users to share their experiences with Lunar Linux. Your report helps others understand:

- What hardware works well with Lunar
- Common challenges and solutions
- Realistic installation timeframes
- Practical optimization strategies
- Real-world performance characteristics

Whether your installation was smooth or challenging, your experience is valuable to the community.

## Featured Reports

These three reports were written on the old Lunar wiki. Each summary below is taken from the report itself; the links go to archived copies of the full text.

### Skinwalker: Installing Lunar on an Eee PC

**Date:** February 25, 2009
**Author:** Skinwalker / The_Deliberator

**System:** Asus Eee PC 1000H, Intel Atom N270 at 1.6 GHz, 1 GB RAM, 160 GB disk, Intel 945 graphics at 1024×600, Ralink wireless

A doctoral student who had moved from Red Hat through Gentoo, Debian and Arch, and had already moved their desktops to Lunar, installed it on a new netbook from a USB stick. The install followed the installation manual with no tweaks; on the slow Atom, rebuilding gcc ran overnight and the first `lunar update` took a working day, without errors. Ethernet, USB, the touchpad, the webcam and sound worked out of the box. The screen needed the Intel X driver and an `xorg.conf` edit for the right resolution, and wireless needed Ralink's own driver built by hand, since the 2.6.27 kernel had no support for it. The verdict: if you're thinking about Lunar on an Eee PC, go ahead.

**Read the full report:** [User Talk: Skinwalker](https://web.archive.org/web/20260521070525/http://wiki.lunar-linux.org/User_talk:Skinwalker) (archived copy)

### Moe: Building a New Lunar Desktop

**Date:** April 30, 2006
**Author:** moe@lunar-linux.org

**System:** AMD Athlon 64 3200+, ASRock 939Dual-SATA2 (ULi 1695 chipset), 512 MB RAM (later 2 GB), Hitachi Deskstar 160 GB SATA disk, GeForce 3 Ti (later a GeForce 7600GT), LG DVD-RAM drive

A Lunar developer's notes on building a quiet desktop for gaming at high resolution. Two things needed work: the SATA-II disk ran at half speed because Hitachi ships the drive limited to 1.5 Gbps (their own utility lifted the limit, and enabled quieter acoustic management too), and the DVD burner ran without DMA until it turned out that the ULi chipset needed the kernel's `uli_15x3` IDE driver, which nothing in its help text pointed to. The report ends with "to be continued".

**Read the full report:** [User Reports: Moe](https://web.archive.org/web/20260521075954/http://wiki.lunar-linux.org/User_Reports:Moe) (archived copy)

### Engelsman: A Newbie's Experience Installing Lunar

**Date:** September 3, 2005
**Author:** Engelsman

**System:** a new home desktop in 2005, with a 3Com network card, an Atheros wifi card, an ATI Radeon 9100 and a modem connection

A Unix veteran (V7 on a PDP-11/70 in 1983, years of Sun, Apollo and HP systems) who ran Lunar at work set it up at home as a development machine. The report is a long, candid diary: installing 1.5.0 and 1.5.1, working through `man lfirsttime`, learning the hard way that `lin -r` reconfigures a module, setting up X, Xfce and Firefox, building a 2.6 kernel, getting the wifi card working with madwifi, sound, a 7-button mouse, and the fallout of the first `lunar update` runs. Several problems were solved with help from developers on #lunar.

**Read the full report:** [User Reports: Engelsman](https://web.archive.org/web/20260521083232/http://wiki.lunar-linux.org/User_Reports:Engelsman) (archived copy)

## Contributing Your Report

We'd love to hear about your Lunar Linux experience! Your report helps the community and potential users understand what to expect.

### What to Include

A good user report typically contains:

#### 1. Background Information

- Your technical experience level
- Previous Linux/Unix experience
- Why you chose Lunar Linux
- What you're using Lunar for (desktop, server, development, etc.)

#### 2. Hardware Specifications

- CPU (model, speed, cores)
- RAM (amount)
- Storage (type, size, speed)
- Graphics card
- Motherboard/chipset
- Any special hardware (RAID, USB devices, etc.)
- Network interfaces

#### 3. Installation Experience

- Which ISO version you used
- Installation method (CD, USB, network, etc.)
- Time required for installation
- Any issues encountered during installation
- How you resolved those issues

#### 4. Post-Installation

- Desktop environment chosen
- Time required for full system setup
- Optimization settings used
- Performance observations
- Any hardware compatibility issues

#### 5. Key Takeaways

- What worked well
- What was challenging
- Tips for others with similar hardware
- Overall impressions

### Formatting Guidelines

- **Be specific:** Include exact model numbers and version numbers
- **Be honest:** Both successes and failures are valuable
- **Be constructive:** Focus on solutions, not complaints
- **Be detailed:** Others will reference your report for years

### How to Submit

1. **Write your report** in markdown format
2. **Include all relevant hardware details**
3. **Document your process** with commands and configurations
4. **Submit via:**
   - a pull request to the [website repository](https://github.com/lunar-linux/lunar-web)
   - an email to the [lunar mailing list](https://lists.lunar-linux.org/postorius/lists/lunar.lunar-linux.org/)

## Tips from the Community

Based on collective user experiences:

### For New Hardware

- Check user reports for similar hardware before installing
- Have a backup plan if hardware detection fails
- Keep driver documentation handy during installation

### For Old Hardware

- Expect longer build times (see [Build Times Guide](/docs/guides/build-times))
- Consider using distcc if you have a faster machine available
- Choose lightweight desktop environments
- Use conservative optimization flags

### General Wisdom

- **Test in a VM first** if you're uncertain
- **Read multiple user reports** for varied perspectives
- **Join IRC** for real-time help during installation
- **Document your own experience** to help others

## Keeping Reports Current

Hardware and software evolve. If you've submitted a report:

- Consider updating it after major Lunar releases
- Note any changes in hardware support
- Share new optimization discoveries

Outdated reports remain valuable as historical reference.

## See Also

- [Installation Guide](/docs/installation/installation-guide)
- [Build Times Guide](/docs/guides/build-times)
- [FAQ](/docs/faq)
- [Contributing to Lunar](/docs/contributing)

