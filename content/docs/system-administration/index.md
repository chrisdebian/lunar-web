---
title: "System Administration"
description: "Running a Lunar system day to day: services, users, network, time zone, kernel updates, Lunar's settings, logs and cleanup"
category: "system-administration"
order: 1
lastUpdated: 2026-11-30
tags: [system-administration, systemd, services, users, network, kernel, lunar]
---

Lunar comes with small menu programs for everyday administration: `lservices`, `luser`, `lnet` and
`ltime` (from the `lunar-tools` module), and `lunar` for the package manager's settings. Run them as
root. Move with the arrow keys and confirm with Enter. Each section also shows the plain commands, so
you can do the same without the menus.

Installing, updating and removing software is covered in
[Lin Basics](/docs/package-management/lin-basics).

## Services

Lunar runs systemd. Manage services with `systemctl`:

```bash
systemctl status sshd       # is it running? Also shows its latest log lines
systemctl start sshd
systemctl stop sshd
systemctl restart sshd
systemctl enable sshd       # start at boot
systemctl disable sshd      # don't start at boot
journalctl -u sshd          # the service's whole log
```

`lservices` does the basics from a menu. It lists the services that your installed modules provide,
marked `+` (enabled at boot) or `-` (disabled), and `1` (running) or `0` (stopped). Pick one to start
or stop it, or to add it to or remove it from the startup sequence.

When you install a module that comes with a service, `lin` asks whether to start it automatically at
boot. After installing or updating a module, `lin` restarts its enabled services. It keeps whatever
you set with `systemctl` or `lservices` in the meantime.

## Users

`luser` manages users and groups from a menu: **UserAdd**, **UserDel**, **UserEdit**, **GroupAdd**,
**GroupDel** and **GroupEdit**. For most changes it shows the command it is about to run
(`useradd`, `usermod`, `userdel`, `groupadd` and so on) and asks you to confirm.

- **UserAdd** asks for the user name, a primary group (an existing one or a new one) and the home
  directory. A "Normal" user gets the first free user ID and `/bin/bash` as shell. The new user then
  opens in **UserEdit**, so you can set the password.
- **UserEdit** changes the password, secondary groups, home directory, shell and full name, and locks
  or unlocks the account.
- **UserDel** removes only the user, or also the files in their home directory, or every file they own
  on the system.

With plain commands:

```bash
useradd -m -s /bin/bash alice   # create alice, with a home directory in /home/alice
passwd alice                    # set the password
usermod -aG audio alice         # add alice to a secondary group
userdel -r alice                # remove alice and the home directory
```

## Network

`lnet` configures network devices and the host name. It writes one systemd-networkd file per device:
`/etc/systemd/network/<device>.network`. The main menu has:

- **Add a network device**: lists the devices that have no configuration yet. Pick one, then choose
  **DHCP** (configured automatically) or **Manual**: IP address, netmask, gateway and up to two name
  servers (DNS)
- **Edit device**: one entry per configured device, to reconfigure it, start, stop or restart it
  (**Manage**), or delete its configuration
- **Setup host name**: sets the system's host name (with `hostnamectl`)
- **Manage network devices**: starts, stops or restarts configured devices

For a manual configuration, `lnet` writes a file like this (a DHCP one has `DHCP=yes` under
`[Network]` instead):

```ini
[Match]
Name=enp3s0

[Network]
Address=192.168.1.10/24
Gateway=192.168.1.1
DNS=192.168.1.1
```

You can also edit these files yourself. To apply your changes and check the result:

```bash
networkctl reload    # read the .network files again
networkctl status    # addresses, gateway and DNS of each device
```

**Wi-fi:** devices whose names start with `wl` are wi-fi devices. Adding or reconfiguring one first
scans for networks (strongest first) and asks for the password if the network has one. `lnet` saves
it in `/etc/wpa_supplicant/wpa_supplicant-<device>.conf` and enables `wpa_supplicant@<device>`, so
install wpa_supplicant first:

```bash
lin wpa_supplicant
```

## Time zone and clock

`ltime` sets the time zone: pick a region, then a city. It points `/etc/localtime` at that zone's file
in `/usr/share/zoneinfo`.

`timedatectl` (part of systemd) shows the time, the time zone and whether the clock is synchronized,
and changes them:

```bash
timedatectl                                 # show the current settings
timedatectl set-timezone Europe/Stockholm   # what ltime does, without the menu
timedatectl set-ntp true                    # keep the clock in sync with systemd-timesyncd
timedatectl set-local-rtc 1                 # keep the hardware clock in local time
```

The hardware clock is in UTC unless you change it. Keep it in local time only if you dual-boot with
Windows, which expects local time.

## Kernel updates

The kernel is a module like any other, built from source on your machine: `linux` is the latest
stable kernel. `linux-lts` is the long-term support kernel; it installs next to `linux`, with `-lts`
at the end of its version.

`lunar update` builds the new kernel whenever the moonbase has a newer version. To rebuild it
yourself, for example to change its configuration:

```bash
lin linux
```

This is what happens:

1. `lin` starts from your saved configuration, `/etc/lunar/local/.config.current` (`.config-lts`
   for `linux-lts`), and asks **Configure linux kernel?** (default no). Answer yes to change it in
   `nconfig` (the first time, it asks whether you prefer `menuconfig` or `xconfig`). Options that
   are new in this kernel get their default values, and the result is saved for the next build.
2. It installs the kernel as `/boot/vmlinuz-<version>-x86_64`, with `System.map` and the
   configuration next to it, and the kernel modules in `/lib/modules/<version>`.
3. If `dracut` is installed, it builds the initramfs, `/boot/initramfs-<version>-x86_64.img`.
4. It updates the boot loader: GRUB (module `grub2`) gets a new `/boot/grub/grub.cfg`, and
   systemd-boot gets an entry in `/boot/loader/entries/`, which becomes the default.
5. It recompiles the installed modules that build their own kernel modules, such as `NVIDIA`, `zfs`
   and `virtualbox-module` (the list is in the module `kernel-reqs`).

Reboot to start the new kernel. Rebuilding the same version keeps the previous build: the kernel,
its modules and the initramfs get `.old` in their names, and systemd-boot keeps an "(old)" entry.

To stay on the kernel you have while the rest of the system updates, hold it:

```bash
lunar hold linux
lunar unhold linux   # when you're ready for the new one
```

## The lunar menu and settings

Run `lunar` on its own for a menu:

| Menu                 | What it has                                                                                                                                                                                  |
|----------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Module Menu**      | Add, remove, hold and rebuild modules, select several from a section at once, update the system                                                                                              |
| **Option Menu**      | Prompt delay, download options, the admin's email, the feature menu (switches such as `AUTOFIX` and `AUTOPRUNE`), integrity checking, mirrors, optimizations, accepted and rejected licenses |
| **Log Menu**         | View install and compile logs, find which module installed a file                                                                                                                            |
| **Queue Menu**       | View and edit the install and removal queues                                                                                                                                                 |
| **Maintenance Menu** | Fix everything, check without fixing, fix dependencies, prune old sources and logs                                                                                                           |

Add, Remove and Select in the Module Menu don't act right away: they put modules in the install and
removal queues. **Foreground Execute** in the main menu processes the queues while you watch;
**Background Execute** does it in the background.

Every setting is a variable. The defaults are in `/etc/lunar/config`, which belongs to the `lunar`
module, so leave it alone. Your own values go in `/etc/lunar/local/config` and override the
defaults. Change them from the menus or the command line:

```bash
lunar set                    # list your settings
lunar set PROMPT_DELAY       # show your value for one
lunar set PROMPT_DELAY 30    # change it
lunar unset PROMPT_DELAY     # back to the default
```

`PROMPT_DELAY` is how many seconds `lin` waits for an answer before it takes the default (150 unless
you change it). That's why a long `lunar update` doesn't stop at every question.

To back up your Lunar settings and the list of installed modules:

```bash
lvu export
```

This writes `/root/snapshot-<host>-<date>.tar.xz`. On a new system, `lvu import` with that file
restores the settings and installs the same modules.

## Logs, paths and cleanup

Where Lunar keeps things:

| Path                      | What's in it                                                                                   |
|---------------------------|------------------------------------------------------------------------------------------------|
| `/var/log/lunar/activity` | Every `lin` and `lrm`: date, module, version and whether it worked                             |
| `/var/log/lunar/compile`  | Compile logs, one per module version (`lvu compile MODULE`)                                    |
| `/var/log/lunar/install`  | The files each module installed (`lvu install MODULE`)                                         |
| `/var/log/lunar/md5sum`   | Checksums of those files, used by `lunar fix`                                                  |
| `/var/spool/lunar`        | Downloaded sources                                                                             |
| `/var/cache/lunar`        | Install caches: a packed copy of each installed module, used to reinstall it without compiling |
| `/var/state/lunar`        | The list of installed modules and the dependency database                                      |
| `/etc/lunar/local`        | Your settings, the answers to each module's questions, and the saved kernel configuration      |

After an update, these show what happened:

```bash
lvu updatelog          # what the last update, rebuild or fix did, and what failed
lvu failed             # modules whose last install failed
lvu activity           # the whole activity log
lvu activity nano      # the activity log for one module
```

Sources, install caches and logs build up over time. `lunar prune` removes the ones that don't belong
to the versions you have installed now:

```bash
lunar prune
```

`lunar update` does this for you after updating anything, because `AUTOPRUNE` is on by default. Turn
it off with `lunar set AUTOPRUNE off` if you want to keep old versions to go back to.

**Mail reports:** with `MAIL_REPORTS` on, Lunar mails each module's install and compile log to
`ADMIN` (`root` unless you change it). It sends them with the `mail` command, so the system needs a
working mailer.

```bash
lunar set ADMIN you@example.org
lunar set MAIL_REPORTS on
```

## Integrity

`lunar fix` checks every installed module and recompiles the broken ones. By default it looks for
missing files, programs and libraries that can't find a library they need, and changed binaries:

```bash
lunar fix          # check everything and fix what's broken
lunar fix nano     # check and fix one module
lunar nofix        # check only, change nothing
lunar fixdepends   # rebuild the dependency database from the installed modules
```

`lunar update` runs `lunar fix` after updating anything, because `AUTOFIX` is on by default. Choose
which checks run in `lunar` → **Option Menu** → **Integrity Checking**.

Two more checks with `lvu`:

```bash
lvu orphans   # installed modules that are missing dependencies
lvu alien     # files on the system that no module installed (takes a few minutes)
```

`lvu alien` finds files that Lunar doesn't know about, such as ones you copied in by hand. It is not
a security check.
