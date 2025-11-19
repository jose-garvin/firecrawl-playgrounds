# Robots Tests

This directory contains tests for exploring Firecrawl's error handling and robots.txt blocking functionality.

## Test Files

### `robots-crawl-test.js`
Tests async crawling and the `getCrawlErrors` function. This test demonstrates:
- Async crawl execution against Cloudflare search results page
- Polling for crawl completion
- Calling `getCrawlErrors` to retrieve error information
- Analyzing the structure and content of error responses
- Displaying robots.txt blocked URLs
- Error details and status codes

**Make Command:** `make test-robots`

## Purpose

This test helps with:
- Understanding what `getCrawlErrors` returns
- Identifying robots.txt blocked URLs
- Analyzing crawl errors and their structure
- Testing error handling for different scenarios
- Exploring the error response format from Firecrawl API

## Usage

Run the robots test:
```bash
make test-robots
```

Or directly with npm:
```bash
npm run test:robots
```

## What to Expect

The test will:
1. Start an async crawl against `https://www.cloudflare.com/en-gb/searchresults/?language=English`
2. Poll for completion status
3. Call `getCrawlErrors` with the crawl ID
4. Display the complete error response structure
5. Show any errors encountered during crawling
6. List any URLs blocked by robots.txt

## Error Response Structure

The `getCrawlErrors` function returns an object with:
- `errors`: Array of error objects containing URL and error details
- `robotsBlocked`: Array of URLs that were blocked by robots.txt

Each error object typically contains:
- `url`: The URL that encountered an error
- `error`: Error message or description
- `statusCode`: HTTP status code (if applicable)

