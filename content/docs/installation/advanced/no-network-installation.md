---
title: "Installing Without Network Access"
description: "Install Lunar on a computer with no network, then bring the moonbase and sources over on a USB stick"
category: "installation"
tags: ["installation", "advanced", "offline", "network"]
order: 2
lastUpdated: 2026-11-30
---

The installer needs no network: it copies the whole base system from the ISO. You can install Lunar
on a computer that is offline by following the [installation guide](/docs/installation/installation-guide)
as usual.

What the offline system lacks afterwards is what Lunar normally downloads:

- **A fresh moonbase.** The moonbase is the list of modules, with the version and checksum of each
  one's source. The installed system has the moonbase from the day the ISO was built.
- **Sources.** Lunar compiles every module from source, and the ISO carries no source files. `lin`
  looks for them in `/var/spool/lunar` before it tries to download anything.

You bring both over from a Lunar system that has network access: another computer, or a virtual
machine running Lunar. The commands below run as root.

## On the system with network access

1. Fetch a fresh moonbase:

   ```bash
   lin moonbase
   ```

   This keeps the downloaded archive as `/var/spool/lunar/moonbase.tar.bz2`.

2. Download the sources of the modules you want to install:

   ```bash
   lget nano openssh
   ```

   `lget` fetches only the modules you name, not their dependencies, so name those too. To download
   the source of every module in the moonbase instead (a lot of data), run:

   ```bash
   lget --all
   ```

   The sources land in `/var/spool/lunar`, next to the moonbase archive.

3. Copy that folder to a USB stick or disk, here mounted on `/mnt`:

   ```bash
   cp -r /var/spool/lunar /mnt/
   ```

The moonbase and the sources now match: each source has the version and checksum that this
moonbase expects. Copy them together, and fetch them again together next time.

## On the offline system

1. Mount the stick and copy the sources into place:

   ```bash
   mount /dev/sdX1 /mnt
   cp /mnt/lunar/* /var/spool/lunar/
   ```

2. Install the moonbase from the stick:

   ```bash
   lget moonbase --url file:///mnt/lunar/moonbase.tar.bz2
   ```

   Point `--url` at the copy on the stick, not at `/var/spool/lunar/moonbase.tar.bz2`: `lget`
   deletes its cached copy before it fetches the new one. Your own modules in `zlocal` are kept.

3. Install modules as usual. `lin` finds the sources in `/var/spool/lunar` and doesn't download:

   ```bash
   lin nano
   ```

## Updating offline

Don't run `lunar update` on the offline system: it starts by downloading the moonbase, and stops when
that fails. Repeat the steps above instead, then run:

```bash
lunar renew
```

This rebuilds every installed module that the new moonbase has a newer version of, which is what
`lunar update` does after fetching the moonbase. Each of those modules needs its source in
`/var/spool/lunar`, so on the system with network access download them too, or use `lget --all`.

If a source is missing, `lin` tries to download it and fails. Fetch it on the other system with
`lget` and copy it over.

## See also

- [Package Management Basics](/docs/package-management/lin-basics)
- [Moonbase](/docs/package-management/moonbase)
- [Writing the ISO to USB](/docs/installation/advanced/no-cd-installation)
