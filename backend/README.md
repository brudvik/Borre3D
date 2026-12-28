# Borre3D: API and admin

Takes what visitors send in from the form in the model, and lets the administrator read it. The same site also serves
the model at `/` and the admin at `/admin`.

.NET 10, EF Core 9 with Pomelo, **MySQL 5.7 or later**, CQRS, passkeys, and an Angular 21 admin in `../admin`.

## Install

For IIS: `.\create-release.ps1` in the top folder makes a ZIP in `releases`, with the instructions in `INSTALLER.txt`.
By hand:

1. Run `npm install --prefix admin` once, and then `npm run site`. The finished site is in `artifacts/site`.
2. Copy it to the server. On IIS: install the .NET 10 hosting bundle, make a site with https, and let the application
   pool write to the folder `App_Data`. Running it by hand also works: `dotnet Borre3D.Api.dll` in that folder.
3. Open `https://<address>/admin/setup`, on the address the site is going to have. Fill in the MySQL details and
   register a passkey. That is all: there is no configuration file to edit.

Setup is open without a code for one hour after the start, and only from this machine or the local network. Otherwise
the page asks for the code in `App_Data/setup-code.txt`. When the passkey is registered, setup is closed for good.

**Upgrading:** stop the site, copy the new files over the old ones, and start it. Keep `App_Data`. The tables are
updated at the start, so the MySQL account must then be allowed to change tables.

**Back up** the database and `App_Data`. On Windows, the keys that open the database password only work on the same
machine. After moving to another one, delete `App_Data/database.json` and `App_Data/keys`, and do the database step again.

**All passkeys lost:** run `dotnet Borre3D.Api.dll reset-admin` on the server, start the site again, and open
`/admin/setup`. What was sent in, is kept.

## Optional settings

In `appsettings.json` or environment variables. None are needed.

| Setting                     | What it does                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------ |
| `Borre3D:DataPath`          | the data folder, default `App_Data`                                                  |
| `ConnectionStrings:Borre3D` | the database, instead of the one from setup                                          |
| `ReverseProxy:KnownProxies` | addresses of a proxy in front of the site; needed for rate limits to work behind one |
| `Setup:RequireCode`         | always ask for the setup code                                                        |

## How it is built

| Project                  | Content                                                                    |
| ------------------------ | -------------------------------------------------------------------------- |
| `Borre3D.Domain`         | contributions, limits and which files are accepted                         |
| `Borre3D.Application`    | commands and queries, each with one handler, and our own small dispatcher  |
| `Borre3D.Infrastructure` | EF Core, migrations, files on disk, encrypted settings, setup state        |
| `Borre3D.Api`            | thin endpoints, passkeys, rate limits and error answers                    |
| `Borre3D.Tests`          | rules for the code, and the whole site against MySQL 5.7 and 8.4 in Docker |

- **Files** are checked by extension _and_ content, get a name of our own, and are kept outside the web folder. The
  limits are in `ContributionLimits.cs`; `web.config` must allow a little more than the total.
- **Errors** are keys such as `file.too_large`. The model and the admin turn them into Norwegian.
- **Privacy:** no addresses are stored. Name and contact are optional, and only shown in the admin. Deleting a
  contribution also deletes its files.
- **MySQL 5.7** has no window functions or CTEs, and EF Core always writes SQL for 5.7 (`MySqlSupport.cs`).
- New migration: `dotnet ef migrations add <Name> -p src/Borre3D.Infrastructure -s src/Borre3D.Infrastructure -o
Persistence/Migrations`

## Development

Run the API with `dotnet run --project backend/src/Borre3D.Api` (port 5196) and the admin with `npm start --prefix admin`
(<http://localhost:4216/admin/>).
