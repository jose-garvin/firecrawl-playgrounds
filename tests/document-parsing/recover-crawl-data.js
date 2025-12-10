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
function saveExtractedData(result, jobId) {
  ensureOutputDir();
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const baseFilename = `recovered-${jobId}-${timestamp}`;
  
  const savedFiles = [];
  
  try {
    // Save complete JSON response
    const jsonPath = path.join(OUTPUT_DIR, `${baseFilename}.json`);
    fs.writeFileSync(jsonPath, JSON.stringify(result, null, 2), 'utf8');
    savedFiles.push(jsonPath);
    console.log(`💾 Saved complete JSON to: ${jsonPath}`);
    
    // Save crawl metadata separately
    if (result.jobId || result.status) {
      const metadataPath = path.join(OUTPUT_DIR, `${baseFilename}-metadata.json`);
      const metadata = {
        jobId: result.jobId,
        status: result.status,
        total: result.total,
        completed: result.completed,
        creditsUsed: result.creditsUsed,
        partial: result.partial,
        failed: result.failed,
      };
      fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2), 'utf8');
      savedFiles.push(metadataPath);
      console.log(`💾 Saved metadata to: ${metadataPath}`);
    }
    
    // For crawl results, save each page separately
    if (result.data && Array.isArray(result.data)) {
      console.log(`\n📄 Saving ${result.data.length} page(s)...\n`);
      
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
 * Display complete Firecrawl response
 */
function displayCompleteResponse(result, jobId) {
  console.log('\n' + '='.repeat(80));
  console.log(`📊 Firecrawl Crawl Status - Job ID: ${jobId}`);
  console.log('='.repeat(80) + '\n');
  
  // Display crawl status properties
  console.log('🔑 Crawl Status Properties:');
  console.log(`   - jobId: ${result.jobId || 'N/A'}`);
  console.log(`   - status: ${result.status || 'N/A'}`);
  console.log(`   - total: ${result.total || 0}`);
  console.log(`   - completed: ${result.completed || 0}`);
  console.log(`   - partial: ${result.partial || 0}`);
  console.log(`   - failed: ${result.failed || 0}`);
  console.log(`   - creditsUsed: ${result.creditsUsed || 'N/A'}`);
  console.log(`   - expiresAt: ${result.expiresAt || 'N/A'}`);
  console.log(`   - data: ${result.data ? `Present (${result.data.length} pages)` : 'N/A'}`);
  console.log(`   - errors: ${result.errors ? 'Present' : 'N/A'}`);
  
  // Display errors if present
  if (result.errors && Array.isArray(result.errors) && result.errors.length > 0) {
    console.log('\n⚠️  Errors:');
    result.errors.forEach((error, idx) => {
      console.log(`   ${idx + 1}. ${JSON.stringify(error, null, 2)}`);
    });
  }
  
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
  } else {
    console.log('\n⚠️  No data available in response');
    console.log('   This might mean:');
    console.log('   - The crawl is still in progress');
    console.log('   - The crawl failed');
    console.log('   - The data has expired');
    console.log('   - The jobId is invalid');
  }
  
  // Display full JSON structure
  console.log('\n📦 Complete JSON Structure:');
  console.log(JSON.stringify(result, null, 2));
  
  console.log('\n' + '='.repeat(80) + '\n');
}

/**
 * Recover crawl data from Firecrawl using jobId/requestId
 */
async function recoverCrawlData(jobId) {
  if (!jobId) {
    console.error('❌ Error: jobId/requestId is required');
    console.log('\nUsage:');
    console.log('  node recover-crawl-data.js <jobId>');
    console.log('  or');
    console.log('  JOB_ID=<jobId> node recover-crawl-data.js');
    process.exit(1);
  }
  
  console.log('🔍 Recovering crawl data from Firecrawl...\n');
  console.log(`Job ID / Request ID: ${jobId}\n`);
  
  try {
    const startTime = Date.now();
    
    // Get crawl status from Firecrawl API
    console.log('📡 Requesting data from Firecrawl API...\n');
    const result = await firecrawl.getCrawlStatus(jobId);
    
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    
    console.log(`✅ Data retrieved in ${duration}s\n`);
    
    // Check if data has expired
    if (result.expiresAt) {
      const expiresAt = new Date(result.expiresAt);
      const now = new Date();
      if (now > expiresAt) {
        console.log('⚠️  WARNING: Data has expired!');
        console.log(`   Expired at: ${expiresAt.toISOString()}`);
        console.log(`   Current time: ${now.toISOString()}`);
        console.log(`   This may explain why data array is empty.\n`);
      } else {
        console.log(`ℹ️  Data expires at: ${expiresAt.toISOString()}`);
        const timeUntilExpiry = Math.round((expiresAt - now) / 1000);
        console.log(`   Time until expiry: ${timeUntilExpiry} seconds\n`);
      }
    }
    
    // Display complete response
    displayCompleteResponse(result, jobId);
    
    // If status is completed but no data, try to get more diagnostic info
    if (result.status === 'completed' && (!result.data || result.data.length === 0)) {
      console.log('\n🔍 DIAGNOSTIC: Status is "completed" but no data found.');
      console.log('   Investigating possible causes...\n');
      
      // Try to get crawl errors for more information
      try {
        console.log('📡 Calling getCrawlErrors() for additional diagnostic info...\n');
        const errors = await firecrawl.getCrawlErrors(jobId);
        
        console.log('📋 Crawl Errors Response:');
        console.log(JSON.stringify(errors, null, 2));
        
        if (errors.errors && errors.errors.length > 0) {
          console.log(`\n❌ Found ${errors.errors.length} error(s):`);
          errors.errors.forEach((error, idx) => {
            console.log(`   ${idx + 1}. URL: ${error.url || 'N/A'}`);
            console.log(`      Error: ${error.error || 'N/A'}`);
            if (error.statusCode) {
              console.log(`      Status Code: ${error.statusCode}`);
            }
          });
        } else {
          console.log('\n✅ No errors found in getCrawlErrors()');
        }
        
        if (errors.robotsBlocked && errors.robotsBlocked.length > 0) {
          console.log(`\n🤖 Found ${errors.robotsBlocked.length} URL(s) blocked by robots.txt:`);
          errors.robotsBlocked.slice(0, 10).forEach((url, idx) => {
            console.log(`   ${idx + 1}. ${url}`);
          });
          if (errors.robotsBlocked.length > 10) {
            console.log(`   ... and ${errors.robotsBlocked.length - 10} more`);
          }
        } else {
          console.log('\n✅ No robots.txt blocks found');
        }
        
        // Possible explanations
        console.log('\n💡 Possible explanations for empty data:');
        if (errors.robotsBlocked && errors.robotsBlocked.length > 0) {
          console.log('   - URLs were blocked by robots.txt');
        }
        if (errors.errors && errors.errors.length > 0) {
          console.log('   - URLs failed to scrape (see errors above)');
        }
        if (result.total === 0 && result.completed === 0) {
          console.log('   - No pages were queued or processed');
          console.log('   - The initial URL might be invalid or inaccessible');
          console.log('   - The crawl might have been configured with limit: 0 or invalid filters');
        }
        if (result.expiresAt && new Date() > new Date(result.expiresAt)) {
          console.log('   - Data has expired and was removed from Firecrawl servers');
        }
        console.log('   - The crawl completed successfully but found no pages to process');
        
      } catch (error) {
        console.log(`\n⚠️  Could not retrieve crawl errors: ${error.message}`);
        console.log('   This might indicate the jobId is invalid or the data has expired.');
      }
    }
    
    // Save extracted data to files
    if (result.data && result.data.length > 0) {
      console.log('\n💾 Saving recovered data to files...\n');
      saveExtractedData(result, jobId);
    } else {
      console.log('\n⚠️  No data to save (data array is empty or missing)\n');
    }
    
    // Additional analysis for Excel files if detected
    if (result.data && result.data.length > 0) {
      const firstPage = result.data[0];
      if (firstPage.markdown) {
        // Check if it looks like an Excel file (has sheet markers)
        const sheetMatches = firstPage.markdown.match(/^##\s+.+$/gm);
        if (sheetMatches && sheetMatches.length > 0) {
          console.log('📊 Excel File Analysis:');
          console.log(`   - Number of sheets detected: ${sheetMatches.length}`);
          console.log('   - Sheet names:');
          sheetMatches.forEach((match, idx) => {
            const sheetName = match.replace(/^##\s+/, '');
            console.log(`     ${idx + 1}. ${sheetName}`);
          });
        }
      }
    }
    
    return result;
    
  } catch (error) {
    console.error('❌ Error recovering crawl data:', error.message);
    console.error('   Error details:', error);
    if (error.stack) {
      console.error('   Stack trace:', error.stack);
    }
    
    if (error.status === 404) {
      console.error('\n💡 The jobId might be invalid or the data has expired.');
    } else if (error.status === 401) {
      console.error('\n💡 Check your FIRECRAWL_API_KEY in the .env file.');
    }
    
    throw error;
  }
}

/**
 * Main function
 */
async function main() {
  // Get jobId from command line argument or environment variable
  const jobId = process.argv[2] || process.env.JOB_ID;
  
  if (!jobId) {
    console.error('❌ Error: jobId/requestId is required');
    console.log('\nUsage:');
    console.log('  node recover-crawl-data.js <jobId>');
    console.log('  or');
    console.log('  JOB_ID=<jobId> node recover-crawl-data.js');
    console.log('\nExample:');
    console.log('  node recover-crawl-data.js abc123def456');
    console.log('  JOB_ID=abc123def456 node recover-crawl-data.js');
    process.exit(1);
  }
  
  console.log('🚀 Firecrawl Crawl Data Recovery');
  console.log('='.repeat(80) + '\n');
  
  await recoverCrawlData(jobId);
  
  console.log('\n✅ Recovery completed!\n');
}

// Run the recovery
main().catch((error) => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});

