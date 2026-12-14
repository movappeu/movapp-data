# Airtable backup

The 14 December 2026 export contains eight original CSV files.
The four alphabet tables contain audio links. The two phrase views contain
image links. The two category views contain no attachment links.

## Comparison with `data/`

**All phrases, available translations, categories, alphabet entries, and
attachments in this Airtable export are already in [`data/`](../data/).**
No additional import is needed for this content.

| Airtable table | CSV rows | Rows matched in JSON |
| --- | ---: | ---: |
| Phrases data | 1,912 | 1,912 |
| Categories data | 43 | 43 |
| Czech alphabet | 42 | 42 |
| Polish alphabet | 42 | 42 |
| Slovak alphabet | 46 | 46 |
| Ukrainian alphabet | 33 | 33 |

The counts combine all language pairs. Each row counts once. The Full
and Export views contain the same rows and values in their shared columns.
The row order can differ.

The Czech, Polish, and Slovak dictionaries contain 1,893, 1,759, and
1,877 translated phrases, respectively. All differences in these counts
come from blank translations or `#notranslate` markers in Airtable.
Category names and phrase membership match for each available translation.
The alphabet letters, transcriptions, examples, and audio also match.
The text comparison ignores speech tags and surrounding spaces.

All 190 attachment URLs have a file with the same SHA-256 checksum in
`data/`. This includes all 124 MP3 audio links and all 66 SVG image links.

Keep the CSVs to preserve the original speech tags, edit dates,
`#notranslate` markers, and Airtable validation fields.

## Export view and Full view

The person who supplied the exports included this note about the two views.

> I sent you two exports for each table, `Phrases data` and `Categories data`.
> I no longer remember exactly how the views differed. I do remember that
> your team used the API to retrieve the Export view and that the Full view
> had extra columns for editors.

In this backup, both Full views include an `error_check` column.
The Full view for `Phrases data` also includes the last edit dates for
each language and the image. The Full view for `Categories data` also
includes a description column for each of the four languages.

## Find an attachment

Use [the attachment mapping](mapping/attachments.csv) to find a file in
the repository. Match the URL in parentheses in the CSV to `airtable_url`.
The `repository_path` starts at the repository root. The `sha256` column
contains the file checksum.

The 294 references use 190 URLs for 124 MP3 files and 66 SVG files.
Each mapping row identifies one match. For 44 URLs, two files have the
same content. Either file can supply the original bytes.

The backup uses the files in `data/` directly. To recreate the original
download layout, remove `https://` from each URL and use the result as
the destination path under a separate folder. Copy one matching file
to each destination. This works even after the Airtable links expire.

## Check the backup offline

Run the tests from the repository root with Python 3.9 or later.

```sh
python3 -B backup-airtable/test_backup.py
```

If files move within `data/`, run `python3 -B backup-airtable/map_attachments.py`
to refresh the paths. Keep the mapping file. The script needs its original
URLs and checksums. It stops before writing if a checksum has no match.

The tests compare the mapping with the local files. They also compare
the Export views with the dictionary and alphabet JSON files in `data/`.
They check phrase translations, images, category names, letters,
transcriptions, examples, and alphabet audio. They ignore speech tags
and surrounding spaces in display text. A blank translation or
`#notranslate` means that the language has no entry.
