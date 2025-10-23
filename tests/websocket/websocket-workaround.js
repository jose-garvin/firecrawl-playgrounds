import Firecrawl from '@mendable/firecrawl-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

async function testWebSocketWithWorkaround() {
  console.log('🔧 Testing Firecrawl WebSocket with Workaround...\n');
  
  try {
    console.log('📄 Testing WebSocket crawl with synchronization workaround');
    console.log('Crawling: https://www.inbenta.com/');
    
    const overallStartTime = Date.now();
    console.log(`⏰ Starting WebSocket crawl at: ${new Date().toISOString()}`);
    
    const started = await firecrawl.startCrawl('https://www.inbenta.com/', {
      limit: 10,
      scrapeOptions: {
        formats: ['markdown', 'html'],
        onlyMainContent: false,
        timeout: 30000,
        waitFor: 2000
      },
      allowExternalLinks: false,
      allowSubdomains: true,
      maxConcurrency: 2,
      delay: 1
    });
    
    console.log(`✅ Crawl started! Job ID: ${started.id}`);
    console.log('🔌 WebSocket connection established...\n');
    
    const watcher = firecrawl.watcher(started.id, { 
      kind: 'crawl', 
      pollInterval: 2, 
      timeout: 120 
    });
    
    let pageCount = 0;
    let hasReceivedDocuments = false;
    let documentEvents = [];
    let isDoneEventReceived = false;
    const startTime = Date.now();
    
    console.log('👀 Real-time crawl monitoring with workaround:');
    console.log('   (Each line represents a page being processed)\n');
    
    // Promise to wait for WebSocket completion with workaround
    const wsPromise = new Promise((resolve, reject) => {
      watcher.on('document', (doc) => {
        console.log("EVENT DOCUMENT");
        const elapsed = Math.round((Date.now() - startTime) / 1000);
        pageCount++;
        hasReceivedDocuments = true;
        documentEvents.push(doc);
        console.log(`   📄 [${elapsed}s] Page ${pageCount}: ${doc.metadata?.title || 'Processing...'}`);
        console.log(`   📄 Document metadata:`, {
          url: doc.metadata?.sourceURL,
          statusCode: doc.metadata?.statusCode,
          hasContent: !!(doc.markdown || doc.html),
          error: doc.metadata?.error
        });
      });
      
      watcher.on('error', (err) => {
        console.error('❌ WebSocket error:', err?.error || err);
        reject(err);
      });
      
      watcher.on('done', async (state) => {
        console.log("EVENT DONE");
        console.log("Raw state:", JSON.stringify(state, null, 2));
        
        isDoneEventReceived = true;
        const elapsed = Math.round((Date.now() - startTime) / 1000);
        
        // WORKAROUND: If we get "done" event but no documents and empty data,
        // wait a bit and check the API status again
        if (!hasReceivedDocuments && state.data?.length === 0) {
          console.log(`\n🔧 WORKAROUND: Detected premature "done" event`);
          console.log(`   Waiting 5 seconds and checking API status...`);
          
          await new Promise(resolve => setTimeout(resolve, 5000));
          
          try {
            const apiStatus = await firecrawl.getCrawlStatus(started.id);
            console.log("API Status after wait:", JSON.stringify(apiStatus, null, 2));
            
            // If API still shows scraping, wait more
            if (apiStatus.status === 'scraping') {
              console.log(`   API still scraping, waiting additional 10 seconds...`);
              await new Promise(resolve => setTimeout(resolve, 10000));
              
              const finalApiStatus = await firecrawl.getCrawlStatus(started.id);
              console.log("Final API Status:", JSON.stringify(finalApiStatus, null, 2));
              
              if (finalApiStatus.status === 'completed' && finalApiStatus.data?.length > 0) {
                console.log(`   ✅ WORKAROUND SUCCESS: Got data from API after wait`);
                resolve(finalApiStatus);
                return;
              }
            } else if (apiStatus.status === 'completed' && apiStatus.data?.length > 0) {
              console.log(`   ✅ WORKAROUND SUCCESS: Got data from API`);
              resolve(apiStatus);
              return;
            }
          } catch (error) {
            console.log(`   ⚠️  Error during workaround: ${error.message}`);
          }
        }
        
        // Get final status to ensure we have complete data
        let finalStatus = state;
        try {
          const completeStatus = await firecrawl.getCrawlStatus(started.id);
          console.log("Complete status from API:", JSON.stringify(completeStatus, null, 2));
          if (completeStatus.status === 'completed') {
            finalStatus = completeStatus;
          }
        } catch (error) {
          console.log(`   ⚠️  Could not get final status, using event data: ${error.message}`);
        }
        
        const totalDuration = Date.now() - overallStartTime;
        const totalDurationSeconds = (totalDuration / 1000).toFixed(2);
        
        // Diagnostic information
        console.log(`\n🔍 DIAGNOSTIC INFORMATION:`);
        console.log(`   WebSocket events received: ${pageCount} documents`);
        console.log(`   Has received documents: ${hasReceivedDocuments}`);
        console.log(`   Document events array length: ${documentEvents.length}`);
        console.log(`   Final status data length: ${finalStatus.data?.length || 0}`);
        console.log(`   Final status total: ${finalStatus.total || 'N/A'}`);
        console.log(`   Final status completed: ${finalStatus.completed || 'N/A'}`);
        console.log(`   Workaround applied: ${!hasReceivedDocuments && state.data?.length === 0}`);
        
        // Check for potential issues
        if (!hasReceivedDocuments && finalStatus.data?.length === 0) {
          console.log(`\n⚠️  WARNING: No documents received via WebSocket and no data in final status`);
          console.log(`   This indicates a systematic issue with Firecrawl WebSocket implementation`);
          
          // Try to get more detailed error information
          try {
            const errors = await firecrawl.getCrawlErrors(started.id);
            console.log(`\n🔍 Crawl Errors Details:`);
            console.log(`   Errors count: ${errors.errors?.length || 0}`);
            console.log(`   Robots blocked: ${errors.robotsBlocked?.length || 0}`);
            if (errors.errors && errors.errors.length > 0) {
              console.log(`   First few errors:`);
              errors.errors.slice(0, 3).forEach((error, index) => {
                console.log(`     ${index + 1}. ${error.url}: ${error.error}`);
              });
            }
            if (errors.robotsBlocked && errors.robotsBlocked.length > 0) {
              console.log(`   Robots.txt blocked URLs:`);
              errors.robotsBlocked.slice(0, 3).forEach((url, index) => {
                console.log(`     ${index + 1}. ${url}`);
              });
            }
          } catch (error) {
            console.log(`   Could not retrieve error details: ${error.message}`);
          }
        }
        
        console.log(`\n✅ CRAWL COMPLETED! (${elapsed}s)`);
        console.log(`⏱️  Total time: ${totalDurationSeconds}s (${totalDuration}ms)`);
        console.log(`   Total pages processed: ${finalStatus.total || 'N/A'}`);
        console.log(`   Credits used: ${finalStatus.creditsUsed || 'N/A'}`);
        console.log(`   Final status: ${finalStatus.status}`);
        console.log(`   Pages per second: ${finalStatus.total ? (finalStatus.total / totalDurationSeconds).toFixed(2) : 'N/A'}`);
        console.log(`   WebSocket events received: ${pageCount} documents`);
        
        resolve(finalStatus);
      });
    });
    
    // Begin watching (WS with HTTP fallback)
    await watcher.start();
    
    // Wait for WebSocket completion (event-driven)
    try {
      await Promise.race([
        wsPromise,
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('WebSocket timeout')), 180000) // Increased timeout
        )
      ]);
    } catch (error) {
      if (error.message === 'WebSocket timeout') {
        console.log('⏰ WebSocket crawl timed out');
      } else {
        console.error('❌ WebSocket crawl error:', error.message);
      }
    }
    
    console.log('\n' + '='.repeat(60));
    
  } catch (error) {
    console.error('❌ Error during WebSocket crawl test:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the test
testWebSocketWithWorkaround().then(() => {
  console.log('\n🎉 WebSocket workaround test completed!');
  process.exit(0);
}).catch(error => {
  console.error('💥 Test failed:', error);
  process.exit(1);
});
