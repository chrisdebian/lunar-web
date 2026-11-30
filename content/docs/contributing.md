---
title: "Contributing to Lunar"
description: "Where to report bugs and send changes: modules, Lunar's own tools, the installer, and this website and its documentation"
tags: ["contributing", "bugs", "github"]
lastUpdated: 2026-11-30
---

Lunar is developed in the open on [GitHub](https://github.com/lunar-linux), by a small team in its
spare time. Anyone can report a problem or send a fix. Each part of Lunar has its own repository, and
that's where its bug reports and changes go.

## Report a Bug or Suggest a Change

Open an issue on the repository the problem concerns:

| The problem is in                                        | Repository                                                       |
|----------------------------------------------------------|------------------------------------------------------------------|
| A module: it doesn't build, is out of date or is missing | The module's moonbase repository (see below)                     |
| `lin`, `lrm`, `lvu`, `lget` or the `lunar` menu          | [lunar](https://github.com/lunar-linux/lunar/issues)             |
| `lnet`, `lservices`, `luser` or `llint`                  | [lunar-tools](https://github.com/lunar-linux/lunar-tools/issues) |
| The installer or the ISO                                 | [lunar-iso](https://github.com/lunar-linux/lunar-iso/issues)     |
| This website or its documentation                        | [lunar-web](https://github.com/lunar-linux/lunar-web/issues)     |

The modules are spread across several moonbase repositories: `moonbase-core`, `moonbase-other`,
`moonbase-xorg`, `moonbase-kde`, `moonbase-gnome`, `moonbase-gnome3`, `moonbase-xfce` and
`moonbase-efl`. To find a module's, look it up in the [module browser](/modules): its page shows the
repository and folder, for example `moonbase-core/archive/gzip`. To ask for a new module, use
`moonbase-other`: it holds most modules outside the base system.

A good report gives:

- the module and its version, or the command, and what you expected to happen
- the exact command that failed and the error it printed
- for a failed build, the compile log. Lunar keeps it as `/var/log/lunar/compile/<module>-<version>.xz`,
  and `lvu compile <module>` shows it. Attach the file, or paste the lines around the first error.

Search the open issues first: someone may have reported it already. For questions, or if you're not
sure something is a bug, ask in [#lunar](https://web.libera.chat/#lunar) on Libera.Chat or on the
`lunar` [mailing list](https://lists.lunar-linux.org/postorius/lists/).

## Modules

Most contributions are module updates. Copy the module to zlocal with `lvu edit`, make and test your
change there, and check it with `llint`. Then fork the module's moonbase repository, copy your change
in and open a pull request. In `moonbase-core`, `moonbase-other` and `moonbase-xorg`, every pull
request is linted and test-built automatically.

[Module Submission](/docs/development/module-submission) walks through it step by step, and
[Development](/docs/development) explains how modules work and how to write a new one.

## Lunar, lunar-tools and the Installer

Changes to the package manager, the other tools and the installer go as pull requests to
[lunar](https://github.com/lunar-linux/lunar), [lunar-tools](https://github.com/lunar-linux/lunar-tools)
and [lunar-iso](https://github.com/lunar-linux/lunar-iso). None of them has a contributing guide of
its own; each one's README describes how its code is laid out.

For anything bigger than a fix, open an issue or ask in #lunar first, so you agree on the approach
before you write the code. Test your change on a Lunar system: the ISO can only be built on one.

## Documentation and This Website

This website, documentation included, is the [lunar-web](https://github.com/lunar-linux/lunar-web)
repository. The documentation pages are Markdown files in `content/docs/`, and the URL follows the
file path: `content/docs/faq.md` is [/docs/faq](/docs/faq). Fix a page or write a new one, and open a
pull request.

The repository's [CONTRIBUTING.md](https://github.com/lunar-linux/lunar-web/blob/main/CONTRIBUTING.md)
has the full workflow and every frontmatter field. The rules you need for a docs page:

- Every page needs a `title` and a `description` in its frontmatter. The other fields are optional.
- Link to other pages with absolute paths (`/docs/faq`, `/docs/faq#general`). `yarn check-content`
  rejects relative links like `../faq`.
- Run `yarn verify` before you open the pull request. It checks the content and links and builds the
  site, and CI runs the same checks.
- Documentation and news are licensed under
  [CC BY-SA 4.0](https://github.com/lunar-linux/lunar-web/blob/main/LICENSE-CONTENT.md), and the
  website's code under [MIT](https://github.com/lunar-linux/lunar-web/blob/main/LICENSE). By
  contributing, you agree to license your work the same way.
