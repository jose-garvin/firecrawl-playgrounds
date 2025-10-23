# Waitfor Tests

This directory contains tests for handling dynamic content using Firecrawl's waitfor functionality.

## Test Files

### `waitfor-scrape-test.js`
Tests waitfor functionality for single page scraping. This test demonstrates:
- Waiting for specific elements to load
- Handling dynamic content rendering
- Timeout and retry mechanisms
- Scraping results validation

**Make Command:** `make test-waitfor-scrape`

### `waitfor-crawl-test.js`
Tests waitfor functionality for multi-page crawling. This test demonstrates:
- Waiting for content across multiple pages
- Crawl-level waitfor configuration
- Progress monitoring with waitfor conditions
- Large-scale crawling with dynamic content

**Make Command:** `make test-waitfor-crawl`

### `waitfor-map-test.js`
Tests waitfor functionality for site mapping. This test demonstrates:
- Waiting for site structure to load
- Map generation with dynamic content
- Navigation element detection
- Site structure analysis

**Make Command:** `make test-waitfor-map`

### `waitfor-bmo-test.js`
Tests waitfor functionality with BMO (Bank of Montreal) website as a real-world example. This test demonstrates:
- Complex dynamic content handling
- Real-world website testing
- Production-like scenarios
- Performance with actual dynamic sites

**Make Command:** `make test-waitfor-bmo`

## Purpose

These tests help with:
- Understanding waitfor functionality for dynamic content
- Testing different waitfor strategies
- Validating content loading mechanisms
- Ensuring reliable scraping of modern web applications

## Usage

Run individual tests:
```bash
make test-waitfor-scrape
make test-waitfor-crawl
make test-waitfor-map
make test-waitfor-bmo
```

Run all waitfor tests:
```bash
make test-waitfor-all
```

## Waitfor Strategies

- **Element-based waiting**: Wait for specific CSS selectors or XPath expressions
- **Text-based waiting**: Wait for specific text content to appear
- **Timeout handling**: Configure appropriate timeouts for different content types
- **Retry mechanisms**: Implement fallback strategies for failed wait conditions
