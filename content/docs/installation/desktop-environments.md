---
title: "Setting up a desktop"
description: "Build a graphical desktop on Lunar Linux: the X server and video drivers, KDE Plasma, Xfce, i3 and dwm, sway on Wayland, a login screen, fonts, sound and everyday programs"
category: "installation"
tags: ["desktop", "xorg", "wayland", "kde", "xfce", "window-manager", "display-manager"]
lastUpdated: 2026-11-30
order: 4
---

The installer gives you a text console and nothing more: Lunar has no default desktop. You build the
one you want with `lin`, and only what you choose gets installed.

Before you start, finish the [installation guide](/docs/installation/installation-guide), including
the first `lunar update`, and have a normal user account (the installer's **U** step, or
`useradd -m` and `passwd`). Run `lin` and `systemctl` as root; start the desktop as your user.

Everything here compiles from source, and a full desktop is a lot of code: Plasma and Firefox are
especially long builds.

## Pick a desktop

- **KDE Plasma**: a complete desktop. Version 6.8 runs on Wayland only.
- **Xfce**: a lighter, traditional desktop on X.
- **i3** or **dwm**: tiling window managers on X, for people who want little more than windows and
  keyboard shortcuts.
- **sway**: a tiling compositor in the style of i3, on Wayland.

Xfce, i3, dwm and Enlightenment need the X server, so start with the next section. Plasma and sway
bring their own Wayland compositor and don't use it; skip to their sections.

## Install X

`XOrg7` is a profile: a module that installs nothing itself and depends on the X libraries,
applications and fonts. It includes `xinit`, which provides `startx`.

```bash
lin XOrg7
```

When `lin` asks about `xf86-input-libinput`, say yes: it handles keyboards, mice and touchpads, and
it's the recommended input driver. Optional dependencies you don't have yet default to no, so read
the questions.

### Video driver

Install the driver for your graphics card. The X server itself (`xorg-server`) comes in with the
input and video drivers.

| Card                         | Module               |
|------------------------------|----------------------|
| AMD Radeon, GCN and newer    | `xf86-video-amdgpu`  |
| Older AMD Radeon, before GCN | `xf86-video-ati`     |
| Intel                        | `xf86-video-intel`   |
| NVIDIA, open source driver   | `xf86-video-nouveau` |
| NVIDIA, proprietary driver   | `NVIDIA`             |

```bash
lin xf86-video-amdgpu
```

- Modern Intel graphics usually run well on the modesetting driver built into the X server, without
  `xf86-video-intel`. Install `xf86-video-intel` only if you have a reason to.
- Module names are case-sensitive: the proprietary NVIDIA driver is `NVIDIA`, in capitals. It builds
  a kernel module too. `NVIDIA-390xx` is the legacy driver for older cards; the moonbase still
  has 390.141 from 2021.

When X won't start, look at its log first: `~/.local/share/xorg/Xorg.0.log` when you started it
as your user with `startx`, or `/var/log/Xorg.0.log` when it runs as root.

To change the keyboard layout, touchpad settings or monitor setup, set up the proprietary NVIDIA
driver, or find out why X won't start, see [Configuring X](/docs/installation/xorg-setup).

## KDE Plasma

[Plasma](https://kde.org/plasma-desktop/) 6.8 is in the KDE moonbase. The `plasma` profile installs
the desktop, its settings, KWin and the Plasma Login Manager:

```bash
lin plasma
```

The profile doesn't include a terminal or a file manager. Add Konsole and Dolphin, or the whole
`kde-applications` profile, which is large:

```bash
lin konsole dolphin
lin kde-applications
```

**Start it from the console.** Plasma 6.8 has no X11 session: it runs on Wayland, and X11 programs
run through Xwayland (KWin depends on `xwayland`). Log in as your user on a text console and run:

```bash
startplasma-wayland
```

**Start it with a login screen.** The Plasma Login Manager comes with the profile. See
[Log in graphically](/docs/installation/desktop-environments#log-in-graphically).

## Xfce

[Xfce](https://www.xfce.org/) 4.20 is in the Xfce moonbase. Install X first, then the `xfce4`
profile. Say yes when it offers `thunar` (the file manager) and `xfce4-terminal`, or install them
afterwards:

```bash
lin xfce4
lin thunar xfce4-terminal
```

**Start it from the console.** Log in as your user and run:

```bash
startxfce4
```

`startxfce4` starts the X server itself.

**Start it with a login screen.** Use LightDM or SDDM: see
[Log in graphically](/docs/installation/desktop-environments#log-in-graphically).

## Other desktops

**Enlightenment** is in the EFL moonbase: `lin enlightenment` installs it together with `efl`, the
libraries it's built on. It runs on X: put `exec enlightenment_start` in `~/.xinitrc` and run
`startx`.

**GNOME** is stuck at 3.38 in the GNOME moonbase and isn't currently maintained.

## Window managers

A window manager gives you windows, workspaces and keyboard shortcuts, and nothing else: you pick the
launcher, notifications and lock screen yourself. Both of these run on X, so install X first.

**i3** is a tiling window manager configured with a plain text file:

```bash
lin i3
```

Type `lin i3`. Don't use the `%I3` alias: it prefers `i3-gaps`, which is older. When `lin` asks
about `i3status` (the status bar) and `i3lock` (the screen locker), say yes. On first start i3 offers
to write a config file to `~/.config/i3/config` and asks which modifier key to use.

**dwm** from [suckless.org](https://dwm.suckless.org/) is a small dynamic window manager. It's
configured at compile time, in its `config.h`:

```bash
lin dwm
```

`lin` offers `dmenu` (a launcher) and `st` (a terminal) as optional dependencies.

Useful companions for either:

- `rofi`: an application launcher and window switcher
- `dunst`: desktop notifications
- `i3lock`: a screen locker, which works with dwm too

**Start it.** Put the window manager in `~/.xinitrc`, then run `startx` as your user:

```bash
echo 'exec i3' > ~/.xinitrc
startx
```

For dwm, write `exec dwm` instead.

## Wayland

Wayland replaces the X server: the compositor draws the screen and handles input itself. Programs that
only speak X11 run through Xwayland. You don't need `XOrg7` or a `xf86-video-*` driver for a Wayland
session.

**sway** is an i3-compatible compositor:

```bash
lin sway swaybg swayidle swaylock foot xwayland
```

Log in as your user on a text console and run:

```bash
sway
```

sway gets access to the screen and input devices through systemd-logind, which starts with every
console login, so you don't need to run the `seatd` daemon. The default config
(`/etc/sway/config`; copy it to `~/.config/sway/config` to change it) opens `foot` with Super+Enter,
the `wmenu` launcher with Super+d (`lin wmenu`) and exits with Super+Shift+e.

**Plasma** runs on Wayland too: see [KDE Plasma](/docs/installation/desktop-environments#kde-plasma).

**Weston** (`lin weston`) is the reference Wayland compositor, useful for testing.

## Log in graphically

A display manager shows a login screen at boot and starts the desktop you choose. Install one, enable
its service and boot into the graphical target:

| Display manager      | Module                 | Service               | Good for                                 |
|----------------------|------------------------|-----------------------|------------------------------------------|
| Plasma Login Manager | `plasma-login-manager` | `plasmalogin.service` | Plasma (comes with the `plasma` profile) |
| SDDM                 | `sddm`                 | `sddm.service`        | Any desktop                              |
| LightDM              | `lightdm`              | `lightdm.service`     | Xfce and other X desktops                |

For Plasma:

```bash
systemctl enable plasmalogin.service
systemctl set-default graphical.target
```

For SDDM:

```bash
lin sddm
systemctl enable sddm.service
systemctl set-default graphical.target
```

SDDM draws its own login screen with X by default, so install X first.

For LightDM, install a greeter (the login screen itself) as well:

```bash
lin lightdm lightdm-gtk-greeter
```

Then tell LightDM to use it: in `/etc/lightdm/lightdm.conf`, under `[Seat:*]`, set
`greeter-session=lightdm-gtk-greeter`. Enable it:

```bash
systemctl enable lightdm.service
systemctl set-default graphical.target
```

Enable only one display manager. To switch, `systemctl disable` the old one first. The
`plasma-login-manager` and `sddm` modules ask "Enable graphical target on boot?" and run
`systemctl set-default graphical.target` for you if you say yes. Reboot to see the login screen.

## Fonts

The fonts that come with X are mostly old bitmap fonts. These cover most websites and documents:

```bash
lin dejavu-ttf liberation-fonts noto-fonts
```

## Sound

PipeWire handles sound, with WirePlumber as its session manager:

```bash
lin pipewire wireplumber
```

Say yes to systemd support when `lin` asks; that installs the user services. Then, as your user (not
root), enable them:

```bash
systemctl --user enable --now pipewire.socket pipewire-pulse.socket wireplumber.service
```

`pipewire-pulse` lets programs written for PulseAudio play through PipeWire.

## Everyday programs

```bash
lin firefox          # Firefox, built from source
lin firefox-bin      # or Mozilla's prebuilt Firefox, without the long compile
lin mpv vlc          # video players
lin libreoffice-bin  # LibreOffice, prebuilt
```

To see what else exists, browse the [module browser](/modules), or find a module's section with
`lvu where` and list the rest of it:

```bash
lvu where i3
lvu section <section>
```

If you get stuck, ask in [#lunar on Libera.Chat](https://web.libera.chat/#lunar).
