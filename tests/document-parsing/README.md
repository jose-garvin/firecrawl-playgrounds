# Document Parsing Tests

This directory contains tests for Firecrawl's document parsing capabilities, specifically for Excel files.

## Overview

Firecrawl supports parsing various document formats including:
- **Excel Spreadsheets** (`.xlsx`, `.xls`)
- **Word Documents** (`.docx`, `.doc`, `.odt`, `.rtf`)
- **PDF Documents** (`.pdf`)

## Test File

### `excel-scrape-test.js`

Tests Firecrawl's ability to parse Excel files using both `scrape` and `crawl` methods.

**Test URL**: `https://static-or00.inbenta.com/681d89823c5e6cf917bef6147a8164d609ce8817f112cba86d68222cce48a450/Base%20prestataires%20%282%29.xlsx`

**What it tests:**
1. **Scrape Method**: Tests scraping the Excel file directly
2. **Crawl Method**: Tests crawling the Excel file (with maxDepth=0)

**Output:**
- Complete response structure from Firecrawl
- Metadata information
- Markdown and HTML content
- Excel-specific analysis (sheet count, table count, etc.)
- Full JSON structure of the response
- **All extracted data is automatically saved to files** in the `output/` directory:
  - Markdown file (`.md`)
  - HTML file (`.html`)
  - Complete JSON response (`.json`)
  - Metadata file (`.json`)

## Running the Tests

### Using npm:
```bash
npm run test:document-parsing
```

### Using Make:
```bash
make test-document-parsing
```

### Direct execution:
```bash
node tests/document-parsing/excel-scrape-test.js
```

## Expected Behavior

According to Firecrawl documentation:
- Excel files are converted to markdown format
- Each worksheet becomes an HTML table
- Worksheets are separated by H2 headings with the sheet name
- Cell formatting and data types are preserved

## Output Files

All extracted data is automatically saved to the `tests/document-parsing/output/` directory with timestamps:
- `excel-scrape-YYYY-MM-DDTHH-MM-SS.md` - Markdown content
- `excel-scrape-YYYY-MM-DDTHH-MM-SS.html` - HTML content
- `excel-scrape-YYYY-MM-DDTHH-MM-SS.json` - Complete JSON response
- `excel-scrape-YYYY-MM-DDTHH-MM-SS-metadata.json` - Metadata only

The output directory is created automatically if it doesn't exist.

## Recovering Crawl Data

### `recover-crawl-data.js`

Utility script to recover crawl data from Firecrawl using a jobId/requestId. This is useful when:
- The "done" event arrives without data (empty data array)
- You need to retrieve data from a previously started crawl
- The crawl completed but you lost the connection

**Usage:**

```bash
# Using npm with command line argument
npm run recover-crawl-data <jobId>

# Using npm with environment variable
JOB_ID=<jobId> npm run recover-crawl-data

# Using Make
make recover-crawl-data JOB_ID=<jobId>

# Direct execution
node tests/document-parsing/recover-crawl-data.js <jobId>
```

**Example:**
```bash
make recover-crawl-data JOB_ID=abc123def456
```

**What it does:**
1. Calls `firecrawl.getCrawlStatus(jobId)` to retrieve data from Firecrawl API
2. Displays complete response structure
3. Saves all recovered data to files in the `output/` directory:
   - Complete JSON response
   - Metadata file
   - Individual page files (markdown, HTML, metadata) if data is available

**Output files:**
- `recovered-<jobId>-<timestamp>.json` - Complete JSON response
- `recovered-<jobId>-<timestamp>-metadata.json` - Crawl metadata
- `recovered-<jobId>-<timestamp>-page-<N>.md` - Markdown for each page
- `recovered-<jobId>-<timestamp>-page-<N>.html` - HTML for each page
- `recovered-<jobId>-<timestamp>-page-<N>-metadata.json` - Metadata for each page

## Documentation

For more information, see: https://docs.firecrawl.dev/features/document-parsing#output-format

