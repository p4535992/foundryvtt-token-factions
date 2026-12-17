# Documentation

All project guides live in this wiki/ directory alongside the src/ and build/ directories in the repository.

| Guide                                      | What it covers                                                                                         |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| [Configuration](configuration.md)          | Module metadata, module settings, local Foundry configuration, build settings, and project conventions |
| [Development](development.md)              | Source and output layout, development builds, linking, the local launcher, and compendiums             |
| [Module API](api/api.md)                   | Public methods, faction borders, readiness, remote calls, and examples for macros and integrations     |
| [Runtime](runtime.md)                      | Lifecycle, settings, public API, optional wrappers, and Foundry smoke tests                            |
| [Socket migration](socketlib-migration.md) | The optional `api.socket.compat` interface for code written against socketlib                          |
| [Releasing](releasing.md)                  | Changelog preparation, exact-tag artifacts, release descriptions, and installation                     |
| [Verification](verification.md)            | Automated release checks and Foundry runtime validation requirements                                   |
| [Upstream](upstream.md)                    | Checking for changes in the template used to create your module                                        |

See the [project README](../README.md) for installation and usage. For local setup, start with the [development guide](development.md#local-setup) and its [command reference](development.md#development-commands).

The [build tools reference](../build/README.md) covers packaging and the local tooling. See [verification](verification.md) for automated release checks and Foundry runtime validation requirements.

The documentation directory is copied into built modules. Developer utilities remain repository tools and are excluded from the installed package.
