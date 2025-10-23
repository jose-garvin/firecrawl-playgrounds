import Firecrawl from '@mendable/firecrawl-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

async function testMultipleUrls() {
  console.log('🔍 Testing WebSocket Crawl with Multiple URLs...\n');
  
  const testUrls = [
    'https://www.inbenta.com/',
    'https://example.com/',
    'https://httpbin.org/',
    'https://jsonplaceholder.typicode.com/',
    'https://www.google.com/'
  ];
  
  for (const url of testUrls) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🌐 Testing URL: ${url}`);
    console.log(`${'='.repeat(60)}`);
    
    try {
      await testSingleUrl(url);
    } catch (error) {
      console.error(`❌ Error testing ${url}:`, error.message);
    }
    
    // Wait between tests
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
}

async function testSingleUrl(url) {
  const overallStartTime = Date.now();
  
  try {
    const started = await firecrawl.startCrawl(url, {
      limit: 5,
      scrapeOptions: {
        formats: ['markdown', 'html'],
        onlyMainContent: false,
        timeout: 15000,
        waitFor: 1000
      },
      allowExternalLinks: false,
      allowSubdomains: true,
      maxConcurrency: 1,
      delay: 1
    });
    
    console.log(`✅ Crawl started! Job ID: ${started.id}`);
    
    const watcher = firecrawl.watcher(started.id, { 
      kind: 'crawl', 
      pollInterval: 2, 
      timeout: 60 
    });
    
    let pageCount = 0;
    let hasReceivedDocuments = false;
    let documentEvents = [];
    const startTime = Date.now();
    
    const wsPromise = new Promise((resolve, reject) => {
      watcher.on('document', (doc) => {
        console.log("EVENT DOCUMENT");
        const elapsed = Math.round((Date.now() - startTime) / 1000);
        pageCount++;
        hasReceivedDocuments = true;
        documentEvents.push(doc);
        console.log(`   📄 [${elapsed}s] Page ${pageCount}: ${doc.metadata?.title || 'Processing...'}`);
        console.log(`   📄 Status: ${doc.metadata?.statusCode}, Has content: ${!!(doc.markdown || doc.html)}`);
      });
      
      watcher.on('error', (err) => {
        console.error('❌ WebSocket error:', err?.error || err);
        reject(err);
      });
      
      watcher.on('done', async (state) => {
        console.log("EVENT DONE");
        console.log("Raw state:", JSON.stringify(state, null, 2));
        
        const elapsed = Math.round((Date.now() - startTime) / 1000);
        const totalDuration = Date.now() - overallStartTime;
        
        // Get final status
        let finalStatus = state;
        try {
          const completeStatus = await firecrawl.getCrawlStatus(started.id);
          console.log("Complete status from API:", JSON.stringify(completeStatus, null, 2));
          if (completeStatus.status === 'completed') {
            finalStatus = completeStatus;
          }
        } catch (error) {
          console.log(`   ⚠️  Could not get final status: ${error.message}`);
        }
        
        // Diagnostic summary
        console.log(`\n🔍 DIAGNOSTIC SUMMARY:`);
        console.log(`   URL: ${url}`);
        console.log(`   WebSocket events: ${pageCount} documents`);
        console.log(`   Has received documents: ${hasReceivedDocuments}`);
        console.log(`   Final data length: ${finalStatus.data?.length || 0}`);
        console.log(`   Final total: ${finalStatus.total || 'N/A'}`);
        console.log(`   Duration: ${elapsed}s`);
        
        // Check for the specific issue
        if (!hasReceivedDocuments && finalStatus.data?.length === 0) {
          console.log(`\n⚠️  ISSUE DETECTED: No documents via WebSocket AND no data in final status`);
          
          // Get error details
          try {
            const errors = await firecrawl.getCrawlErrors(started.id);
            console.log(`   Errors: ${errors.errors?.length || 0}`);
            console.log(`   Robots blocked: ${errors.robotsBlocked?.length || 0}`);
          } catch (error) {
            console.log(`   Could not get errors: ${error.message}`);
          }
        } else if (hasReceivedDocuments && finalStatus.data?.length === 0) {
          console.log(`\n⚠️  PARTIAL ISSUE: Documents via WebSocket but no data in final status`);
        } else if (!hasReceivedDocuments && finalStatus.data?.length > 0) {
          console.log(`\n⚠️  PARTIAL ISSUE: No WebSocket documents but data in final status`);
        } else {
          console.log(`\n✅ SUCCESS: Both WebSocket and final status have data`);
        }
        
        resolve(finalStatus);
      });
    });
    
    await watcher.start();
    
    try {
      await Promise.race([
        wsPromise,
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('WebSocket timeout')), 60000)
        )
      ]);
    } catch (error) {
      if (error.message === 'WebSocket timeout') {
        console.log('⏰ WebSocket crawl timed out');
      } else {
        console.error('❌ WebSocket crawl error:', error.message);
      }
    }
    
  } catch (error) {
    console.error('❌ Error starting crawl:', error.message);
  }
}

// Run the test
testMultipleUrls().then(() => {
  console.log('\n🎉 Multi-URL WebSocket test completed!');
  process.exit(0);
}).catch(error => {
  console.error('💥 Test failed:', error);
  process.exit(1);
});
