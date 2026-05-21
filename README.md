# Table list filter

## Description

This field plug-in renders a `select_one` or `select_multiple` choice list as a sortable, searchable table (via DataTables), and lets you dynamically filter the choices using `include` / `exclude` parameters. It combines the table rendering of the [table-list](https://github.com/surveycto/table-list) plug-in with the choice-filtering of the [preload-filter](https://github.com/surveycto/preload-filter) plug-in.

It is well suited to long pre-loaded choice lists (see [loading multiple-choice options from pre-loaded data](https://docs.surveycto.com/02-designing-forms/03-advanced-topics/04.search-and-select.html)) where the enumerator needs both extra context per choice (multiple columns) and dynamic filtering based on other answers.

## Default SurveyCTO feature support

| Feature / Property | Support |
| --- | --- |
| Supported field type(s) | `select_one`, `select_multiple` |
| Default values | No |
| Custom constraint message | Yes |
| Custom required message | Yes |
| Read only | No |

Using multiple pre-load data columns as labels with the `search()` function is not supported. Instead, store a delimited table in a single column of pre-loaded data — see the `delimiter` / `headers` parameters below.

## How to use

1. Build the plug-in into `table-list-filter.fieldplugin.zip` (zip the four files plus the vendor files at the zip root — no subdirectories).
2. Attach it to your form in the SurveyCTO console at upload time.
3. On the relevant field, set the `appearance` to `custom-table-list-filter(...)` with the parameters below. The appearance token is driven by the **zip filename stem**, not by `manifest.name`.

> **Note on re-releases.** Bump `manifest.version` on every re-upload. The form host caches plug-in assets aggressively, so devices may continue serving the previous build until the version changes.

## Parameters

| Key | Value |
| --- | --- |
| `delimiter` | The delimiter used in the choice label column (or pre-loaded column) that contains the table. |
| `headers` | Comma-separated list of column headers. Should match the expected number of columns produced by splitting the label on `delimiter`. |
| `exclude` | A space-separated list of choice values to **exclude**. Choices whose value appears here are dropped from the table. |
| `include` | A space-separated list of choice values. <br><br>If `include` is set and `exclude` is not, only the listed choices are shown. <br><br>If both `include` and `exclude` are set, `include` becomes an exception list to `exclude`: choices in `exclude` are hidden **unless** they are also in `include`. Handy for always-show choices like "None of the above" or "Other". |

The search box shown at the top of the table is provided by DataTables, so there is no separate `search` parameter.

> **Example**
>
> Appearance: `custom-table-list-filter(delimiter='|', headers='ID, Description, Colour', exclude=${already_selected})`
>
> Choice list:
>
> | list_name | value | label |
> | --- | --- | --- |
> | product | 1 | 1 \| Digissim \| Blue |
> | product | 2 | 2 \| Acme \| Red |
>
> The label column will be split into the columns named by `headers`, and any value listed in `${already_selected}` (a space-separated string) will be hidden from the table.

## Behaviour notes

- Filtering happens **before** the table is built, not by removing rendered rows.
- When a stored answer includes values that are now filtered out (for example, on revisiting a field after `exclude` changes), the stale values are dropped and the answer is rewritten to match the visible state.
- Deselecting the last row clears the answer (`setAnswer('')`).
- `clearAnswer()` both clears the answer and deselects all rows in the UI.

## More resources

- **Field plug-in catalog** — [https://support.surveycto.com/hc/en-us/articles/360045235134](https://support.surveycto.com/hc/en-us/articles/360045235134-Field-plug-in-catalog)
- **Developer documentation** — [https://github.com/surveycto/field-plug-in-resources](https://github.com/surveycto/field-plug-in-resources)
- **Using field plug-ins** — [https://docs.surveycto.com/02-designing-forms/03-advanced-topics/06.using-field-plug-ins.html](https://docs.surveycto.com/02-designing-forms/03-advanced-topics/06.using-field-plug-ins.html)
