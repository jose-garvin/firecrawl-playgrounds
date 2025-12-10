import Firecrawl from '@mendable/firecrawl-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

const EXCEL_URL = 'https://static-or00.inbenta.com/681d89823c5e6cf917bef6147a8164d609ce8817f112cba86d68222cce48a450/Base%20prestataires%20%282%29.xlsx';

// Output directory for saved files
const OUTPUT_DIR = path.join(__dirname, 'output');

/**
 * Ensure output directory exists
 */
function ensureOutputDir() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log(`📁 Created output directory: ${OUTPUT_DIR}`);
  }
}

/**
 * Save extracted data to files
 */
function saveExtractedData(result, operationType) {
  ensureOutputDir();
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const baseFilename = `excel-${operationType}-${timestamp}`;
  
  const savedFiles = [];
  
  try {
    // Save markdown
    if (result.markdown) {
      const markdownPath = path.join(OUTPUT_DIR, `${baseFilename}.md`);
      fs.writeFileSync(markdownPath, result.markdown, 'utf8');
      savedFiles.push(markdownPath);
      console.log(`💾 Saved markdown to: ${markdownPath}`);
    }
    
    // Save HTML
    if (result.html) {
      const htmlPath = path.join(OUTPUT_DIR, `${baseFilename}.html`);
      fs.writeFileSync(htmlPath, result.html, 'utf8');
      savedFiles.push(htmlPath);
      console.log(`💾 Saved HTML to: ${htmlPath}`);
    }
    
    // Save complete JSON response
    const jsonPath = path.join(OUTPUT_DIR, `${baseFilename}.json`);
    fs.writeFileSync(jsonPath, JSON.stringify(result, null, 2), 'utf8');
    savedFiles.push(jsonPath);
    console.log(`💾 Saved complete JSON to: ${jsonPath}`);
    
    // Save metadata separately if it exists
    if (result.metadata) {
      const metadataPath = path.join(OUTPUT_DIR, `${baseFilename}-metadata.json`);
      fs.writeFileSync(metadataPath, JSON.stringify(result.metadata, null, 2), 'utf8');
      savedFiles.push(metadataPath);
      console.log(`💾 Saved metadata to: ${metadataPath}`);
    }
    
    // For crawl results, save each page separately
    if (operationType === 'crawl' && result.data && Array.isArray(result.data)) {
      result.data.forEach((page, idx) => {
        const pageBaseFilename = `${baseFilename}-page-${idx + 1}`;
        
        if (page.markdown) {
          const pageMarkdownPath = path.join(OUTPUT_DIR, `${pageBaseFilename}.md`);
          fs.writeFileSync(pageMarkdownPath, page.markdown, 'utf8');
          savedFiles.push(pageMarkdownPath);
          console.log(`💾 Saved page ${idx + 1} markdown to: ${pageMarkdownPath}`);
        }
        
        if (page.html) {
          const pageHtmlPath = path.join(OUTPUT_DIR, `${pageBaseFilename}.html`);
          fs.writeFileSync(pageHtmlPath, page.html, 'utf8');
          savedFiles.push(pageHtmlPath);
          console.log(`💾 Saved page ${idx + 1} HTML to: ${pageHtmlPath}`);
        }
        
        if (page.metadata) {
          const pageMetadataPath = path.join(OUTPUT_DIR, `${pageBaseFilename}-metadata.json`);
          fs.writeFileSync(pageMetadataPath, JSON.stringify(page.metadata, null, 2), 'utf8');
          savedFiles.push(pageMetadataPath);
          console.log(`💾 Saved page ${idx + 1} metadata to: ${pageMetadataPath}`);
        }
      });
    }
    
    console.log(`\n✅ Saved ${savedFiles.length} file(s) to: ${OUTPUT_DIR}\n`);
    return savedFiles;
    
  } catch (error) {
    console.error(`❌ Error saving files: ${error.message}`);
    throw error;
  }
}

/**
 * Helper function to display complete Firecrawl response
 */
function displayCompleteResponse(result, operationType) {
  console.log('\n' + '='.repeat(80));
  console.log(`📊 Complete Firecrawl Response - ${operationType.toUpperCase()}`);
  console.log('='.repeat(80) + '\n');
  
  // Display all top-level properties
  console.log('🔑 Top-level properties:');
  console.log(`   - success: ${result.success !== undefined ? result.success : 'N/A'}`);
  console.log(`   - data: ${result.data ? 'Present' : 'N/A'}`);
  console.log(`   - error: ${result.error ? 'Present' : 'N/A'}`);
  console.log(`   - metadata: ${result.metadata ? 'Present' : 'N/A'}`);
  console.log(`   - markdown: ${result.markdown ? 'Present' : 'N/A'}`);
  console.log(`   - html: ${result.html ? 'Present' : 'N/A'}`);
  console.log(`   - links: ${result.links ? 'Present' : 'N/A'}`);
  console.log(`   - screenshot: ${result.screenshot ? 'Present' : 'N/A'}`);
  console.log(`   - pdf: ${result.pdf ? 'Present' : 'N/A'}`);
  console.log(`   - rawHtml: ${result.rawHtml ? 'Present' : 'N/A'}`);
  console.log(`   - cleanedHtml: ${result.cleanedHtml ? 'Present' : 'N/A'}`);
  console.log(`   - llm_extraction: ${result.llm_extraction ? 'Present' : 'N/A'}`);
  console.log(`   - json: ${result.json ? 'Present' : 'N/A'}`);
  
  // Display metadata details
  if (result.metadata) {
    console.log('\n📋 Metadata:');
    console.log(JSON.stringify(result.metadata, null, 2));
  }
  
  // Display markdown preview (first 500 chars)
  if (result.markdown) {
    console.log('\n📝 Markdown (preview - first 500 chars):');
    console.log(result.markdown.substring(0, 500));
    if (result.markdown.length > 500) {
      console.log(`\n   ... (${result.markdown.length - 500} more characters)`);
    }
    console.log(`\n   Total markdown length: ${result.markdown.length} characters`);
  }
  
  // Display HTML preview (first 500 chars)
  if (result.html) {
    console.log('\n🌐 HTML (preview - first 500 chars):');
    console.log(result.html.substring(0, 500));
    if (result.html.length > 500) {
      console.log(`\n   ... (${result.html.length - 500} more characters)`);
    }
    console.log(`\n   Total HTML length: ${result.html.length} characters`);
  }
  
  // Display links if present
  if (result.links && Array.isArray(result.links)) {
    console.log('\n🔗 Links:');
    console.log(`   Total links: ${result.links.length}`);
    if (result.links.length > 0) {
      console.log('   First 5 links:');
      result.links.slice(0, 5).forEach((link, idx) => {
        console.log(`   ${idx + 1}. ${link}`);
      });
    }
  }
  
  // Display full JSON structure
  console.log('\n📦 Complete JSON Structure:');
  console.log(JSON.stringify(result, null, 2));
  
  console.log('\n' + '='.repeat(80) + '\n');
}

/**
 * Test scraping an Excel file using async crawl method (more robust for large files)
 */
async function testExcelScrape() {
  console.log('📄 Testing Firecrawl Excel File Scraping (using async crawl method)...\n');
  console.log(`URL: ${EXCEL_URL}\n`);
  console.log('ℹ️  Using async crawl method to avoid gateway timeout issues\n');
  
  try {
    const startTime = Date.now();
    
    // Use async crawl method with watcher to handle large files better
    // This avoids the 504 Gateway Timeout issue
    const started = await firecrawl.startCrawl(EXCEL_URL, {
      maxDepth: 0, // Only crawl the Excel file itself
      limit: 1, // Limit to 1 page
      scrapeOptions: {
        formats: ['markdown', 'html'],
        onlyMainContent: false,
        timeout: 1200000, // 20 minutes timeout for large Excel files
      },
    });
    
    console.log(`✅ Crawl job started! Job ID: ${started.id}`);
    console.log('⏳ Waiting for processing to complete...\n');
    
    // Use watcher to monitor progress and wait for completion
    const watcher = firecrawl.watcher(started.id, {
      kind: 'crawl',
      pollInterval: 5, // Poll every 5 seconds
      timeout: 1800, // 30 minutes total timeout
    });
    
    // Wait for completion using watcher
    const result = await new Promise((resolve, reject) => {
      let pageReceived = false;
      
      watcher.on('document', (doc) => {
        if (!pageReceived) {
          pageReceived = true;
          const elapsed = Math.round((Date.now() - startTime) / 1000);
          console.log(`📄 [${elapsed}s] Document received, processing...`);
        }
      });
      
      watcher.on('error', (err) => {
        console.error('❌ Watcher error:', err?.error || err);
        reject(err);
      });
      
      watcher.on('done', async (state) => {
        const elapsed = Math.round((Date.now() - startTime) / 1000);
        console.log(`✅ Processing completed in ${elapsed}s`);
        
        // Get the final crawl result
        try {
          const crawlResult = await firecrawl.getCrawlStatus(started.id);
          resolve(crawlResult);
        } catch (err) {
          reject(err);
        }
      });
      
      watcher.start().catch(reject);
    });
    
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    
    console.log(`✅ Total time: ${duration}s\n`);
    
    // Extract the first page data (since we're only crawling one file)
    let scrapeResult = null;
    if (result.data && Array.isArray(result.data) && result.data.length > 0) {
      scrapeResult = result.data[0];
      // Add metadata from crawl result
      scrapeResult.crawlMetadata = {
        jobId: result.jobId,
        status: result.status,
        total: result.total,
        completed: result.completed,
        creditsUsed: result.creditsUsed,
      };
    } else {
      // If no data, use the result structure directly
      scrapeResult = result;
    }
    
    displayCompleteResponse(scrapeResult, 'scrape');
    
    // Save extracted data to files
    console.log('\n💾 Saving extracted data to files...\n');
    saveExtractedData(scrapeResult, 'scrape');
    
    // Additional analysis for Excel files
    if (scrapeResult.markdown) {
      console.log('📊 Excel File Analysis:');
      
      // Count sheets (H2 headings in markdown)
      const sheetMatches = scrapeResult.markdown.match(/^##\s+.+$/gm);
      const sheetCount = sheetMatches ? sheetMatches.length : 0;
      console.log(`   - Number of sheets detected: ${sheetCount}`);
      
      if (sheetMatches) {
        console.log('   - Sheet names:');
        sheetMatches.forEach((match, idx) => {
          const sheetName = match.replace(/^##\s+/, '');
          console.log(`     ${idx + 1}. ${sheetName}`);
        });
      }
      
      // Count tables
      const tableMatches = scrapeResult.markdown.match(/\|/g);
      const tableCount = tableMatches ? Math.floor(tableMatches.length / 3) : 0; // Rough estimate
      console.log(`   - Estimated number of tables: ${tableCount}`);
      
      // Show first sheet content preview
      const firstSheetMatch = scrapeResult.markdown.match(/^##\s+.+$/m);
      if (firstSheetMatch) {
        const firstSheetIndex = scrapeResult.markdown.indexOf(firstSheetMatch[0]);
        const nextSheetIndex = scrapeResult.markdown.indexOf('\n## ', firstSheetIndex + 1);
        const firstSheetContent = nextSheetIndex > 0 
          ? scrapeResult.markdown.substring(firstSheetIndex, nextSheetIndex)
          : scrapeResult.markdown.substring(firstSheetIndex);
        
        console.log('\n   First sheet content preview:');
        console.log(firstSheetContent.substring(0, 1000));
        if (firstSheetContent.length > 1000) {
          console.log(`\n   ... (${firstSheetContent.length - 1000} more characters)`);
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Error during Excel scrape:', error.message);
    console.error('   Error details:', error);
    if (error.stack) {
      console.error('   Stack trace:', error.stack);
    }
  }
}

/**
 * Test crawling an Excel file
 */
async function testExcelCrawl() {
  console.log('🕷️  Testing Firecrawl Excel File Crawling...\n');
  console.log(`URL: ${EXCEL_URL}\n`);
  
  try {
    const startTime = Date.now();
    
    const result = await firecrawl.crawl(EXCEL_URL, {
      maxDepth: 0, // Only crawl the Excel file itself
      limit: 1, // Limit to 1 page
      scrapeOptions: {
        formats: ['markdown', 'html'],
        onlyMainContent: false,
        timeout: 1200000, // 20 minutes timeout for large Excel files
      },
    });
    
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    
    console.log(`✅ Crawl completed in ${duration}s\n`);
    
    // Save extracted data to files
    console.log('\n💾 Saving extracted data to files...\n');
    saveExtractedData(result, 'crawl');
    
    // Crawl returns a different structure
    console.log('\n' + '='.repeat(80));
    console.log('📊 Complete Firecrawl Response - CRAWL');
    console.log('='.repeat(80) + '\n');
    
    // Display crawl-specific properties
    console.log('🔑 Top-level properties:');
    console.log(`   - jobId: ${result.jobId || 'N/A'}`);
    console.log(`   - status: ${result.status || 'N/A'}`);
    console.log(`   - data: ${result.data ? 'Present' : 'N/A'}`);
    console.log(`   - error: ${result.error ? 'Present' : 'N/A'}`);
    
    // Display data array
    if (result.data && Array.isArray(result.data)) {
      console.log(`\n📋 Crawled pages: ${result.data.length}`);
      
      result.data.forEach((page, idx) => {
        console.log(`\n   Page ${idx + 1}:`);
        console.log(`   - sourceURL: ${page.sourceURL || 'N/A'}`);
        console.log(`   - markdown: ${page.markdown ? `Present (${page.markdown.length} chars)` : 'N/A'}`);
        console.log(`   - html: ${page.html ? `Present (${page.html.length} chars)` : 'N/A'}`);
        console.log(`   - metadata: ${page.metadata ? 'Present' : 'N/A'}`);
        
        if (page.metadata) {
          console.log('   - Metadata details:');
          console.log(JSON.stringify(page.metadata, null, 6));
        }
        
        if (page.markdown) {
          console.log(`\n   - Markdown preview (first 500 chars):`);
          console.log(page.markdown.substring(0, 500));
          if (page.markdown.length > 500) {
            console.log(`\n     ... (${page.markdown.length - 500} more characters)`);
          }
        }
      });
    }
    
    // Display full JSON structure
    console.log('\n📦 Complete JSON Structure:');
    console.log(JSON.stringify(result, null, 2));
    
    console.log('\n' + '='.repeat(80) + '\n');
    
  } catch (error) {
    console.error('❌ Error during Excel crawl:', error.message);
    console.error('   Error details:', error);
    if (error.stack) {
      console.error('   Stack trace:', error.stack);
    }
  }
}

/**
 * Main function to run both tests
 */
async function main() {
  console.log('🚀 Firecrawl Excel Document Parsing Test');
  console.log('='.repeat(80) + '\n');
  
  // Test 1: Scrape
  await testExcelScrape();
  
//   console.log('\n\n');
  
//   // Test 2: Crawl
//   await testExcelCrawl();
  
  console.log('\n✅ All tests completed!\n');
}

// Run the tests
main().catch(console.error);

