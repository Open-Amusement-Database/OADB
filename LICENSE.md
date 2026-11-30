# Licensing

The Open Amusement Database (OADB) repository uses separate licenses for source code, structured database files, and uploaded images.

| Component | Repository paths | License |
| --- | --- | --- |
| Source code and site files | Everything except `src/content/` and `public/uploads/` | [MIT License](#source-code-mit-license) |
| Database and structured data | `src/content/**/*.json` | [Open Database License (ODbL) v1.0](#database-and-structured-data-odbl-10--dbcl-10) (contents under DbCL v1.0) |
| Uploaded images | `public/uploads/*` | [Per-image licenses](#images-publicuploads) (see `src/content/images/*.json`) |

## Database and structured data (ODbL 1.0 + DbCL 1.0)

The structured dataset stored in `src/content/**/*.json` is made available under the [Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/). Any rights in individual copyrightable contents of the database are licensed under the [Database Contents License (DbCL) v1.0](https://opendatacommons.org/licenses/dbcl/1-0/).

### Attribution requirements

When sharing, adapting, or building upon OADB data (including Produced Works such as apps, websites, or maps):

- Credit **Open Amusement Database (OADB)** and link to `https://github.com/Open-Amusement-Database/OADB` (or the published site) where reasonable.
- Retain OpenStreetMap attribution (`© OpenStreetMap contributors`, under the [ODbL v1.0](https://opendatacommons.org/licenses/odbl/1-0/)) where OpenStreetMap coordinates or administrative hierarchies are used.
- Note that facts imported from Wikidata originate under CC0 1.0.

## Images (`public/uploads/*`)

Image files in `public/uploads/` are **excluded** from both the MIT License and ODbL 1.0. Each photograph is governed by its own license and attribution terms.

To determine the license and required credit for any image file (`public/uploads/<id>.<ext>`):

1. Open its corresponding JSON metadata record at `src/content/images/<id>.json`.
2. Check the `licenseId` field and look up the full license details in `src/content/licenses/<licenseId>.json`.
3. Follow the attribution specified by `contributorId` (resolved via `src/content/contributors/<contributorId>.json`) or by `attribution` and `attributionUrl`.

## Source code (MIT License)

All source code, templates, scripts, and configuration files in this repository (excluding `src/content/` and `public/uploads/`) are licensed under the MIT License:

```text
MIT License

Copyright (c) 2026 Open Amusement Database contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Contributions

By submitting a pull request or direct contribution to this repository, you agree that:

- Code and site contributions are licensed under the MIT License.
- Structured data contributions (`src/content/**/*.json`) are licensed under the Open Database License (ODbL) v1.0, with any copyrightable individual contents under the Database Contents License (DbCL) v1.0.
- Uploaded images (`public/uploads/*`) are contributed under the license specified in the corresponding `src/content/images/<id>.json` record, and you have the right to grant that license.
