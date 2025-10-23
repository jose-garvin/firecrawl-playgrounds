import Firecrawl from '@mendable/firecrawl-js';
import dotenv from 'dotenv';

dotenv.config();

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

async function startCrawl(crawlId) {
  console.log(`\n🚀 CRAWL ${crawlId + 1}:`);
  console.log(`⏰ Starting crawl at: ${new Date().toISOString()}`);
  
  // Start a crawl and then watch it
  const { id } = await firecrawl.startCrawl('https://www.as.com', {
    limit: 5,
  });

  console.log(`✅ Crawl ${crawlId + 1} started! Job ID: ${id}`);

  const watcher = firecrawl.watcher(id, { kind: 'crawl', pollInterval: 2, timeout: 120 });

  let pageCount = 0;
  const startTime = Date.now();

  // Return a promise that resolves when the crawl is done
  return new Promise((resolve, reject) => {
    watcher.on('document', (doc) => {
      const elapsed = Math.round((Date.now() - startTime) / 1000);
      pageCount++;
      console.log(`   📄 [${elapsed}s] Crawl ${crawlId + 1} - Page ${pageCount}: ${doc.metadata?.title || 'Processing...'}`);
    });

    watcher.on('error', (err) => {
      console.error(`❌ Crawl ${crawlId + 1} error:`, err?.error || err);
      reject(err);
    });

    watcher.on('done', async (state) => {
      const elapsed = Math.round((Date.now() - startTime) / 1000);
      const totalDuration = Date.now() - startTime;
      const totalDurationSeconds = (totalDuration / 1000).toFixed(2);
      
      console.log(`\n✅ CRAWL ${crawlId + 1} COMPLETED! (${elapsed}s)`);
      //console.log(`   Raw state:`, JSON.stringify(state, null, 2));
      console.log(`   Total pages processed: ${state.total || 'N/A'}`);
      console.log(`   Credits used: ${state.creditsUsed || 'N/A'}`);
      console.log(`   Final status: ${state.status}`);
      console.log(`   WebSocket events received: ${pageCount} documents`);
      console.log(`   Data length: ${state.data?.length || 0}`);
      
      // Check for the specific issue
      if (pageCount === 0 && state.data?.length === 0) {
        console.log(`   ⚠️  WARNING: No documents received via WebSocket and no data in final status`);
      }
      
      console.log(`   ⏱️  Total time: ${totalDurationSeconds}s`);
      console.log(`   Pages per second: ${state.total ? (state.total / totalDurationSeconds).toFixed(2) : 'N/A'}`);
      
      resolve(state);
    });

    // Begin watching (WS with HTTP fallback)
    watcher.start().catch(reject);
  });
}

async function runSequentialCrawls() {
  console.log('🚀 Testing Firecrawl WebSocket Crawl - Sequential Execution...\n');
  console.log('📄 Running 5 crawls sequentially, waiting for each to complete before starting the next\n');
  
  const overallStartTime = Date.now();
  
  try {
    for (let i = 0; i < 5; i++) {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`🔄 Starting Crawl ${i + 1} of 5`);
      console.log(`${'='.repeat(60)}`);
      
      await startCrawl(i);
      
      // Small delay between crawls
      if (i < 4) {
        console.log(`\n⏳ Waiting 2 seconds before starting next crawl...`);
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
    
    const totalDuration = Date.now() - overallStartTime;
    const totalDurationSeconds = (totalDuration / 1000).toFixed(2);
    
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🎉 ALL CRAWLS COMPLETED!`);
    console.log(`⏱️  Total execution time: ${totalDurationSeconds}s`);
    console.log(`📊 Average time per crawl: ${(totalDuration / 5 / 1000).toFixed(2)}s`);
    console.log(`${'='.repeat(60)}`);
    
  } catch (error) {
    console.error('💥 Error during sequential crawls:', error.message);
    throw error;
  }
}



// import Firecrawl from '@mendable/firecrawl-js';
// import dotenv from 'dotenv';

// // Load environment variables
// dotenv.config();

// const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

// async function testWebSocketCrawl() {
//   console.log('🚀 Testing Firecrawl WebSocket Crawl...\n');
  
//   try {
//     // Test 1: WebSocket-based crawl with real-time monitoring
//     console.log('📄 Test 1: WebSocket crawl with real-time data extraction');
//     console.log('Crawling: https://www.inbenta.com/');
    
//     // Start a crawl first
//     const overallStartTime = Date.now();
//     console.log(`⏰ Starting WebSocket crawl at: ${new Date().toISOString()}`);
    
//     const started = await firecrawl.startCrawl('https://www.inbenta.com/', {
//       limit: 5,
//       scrapeOptions: {
//         formats: ['markdown']
//       },
//     });
    
//     console.log(`✅ Crawl started! Job ID: ${started.id}`);
//     console.log('🔌 WebSocket connection established...\n');
    
//     // Use watcher for real-time monitoring
//     const watcher = firecrawl.watcher(started.id, { 
//       kind: 'crawl', 
//       pollInterval: 2, 
//       timeout: 120 
//     });
    
//     let pageCount = 0;
//     const startTime = Date.now();
    
//     console.log('👀 Real-time crawl monitoring:');
//     console.log('   (Each line represents a page being processed)\n');
    
//     // Promise to wait for WebSocket completion
//     const wsPromise = new Promise((resolve, reject) => {
//       // Set up event listeners
//       watcher.on('document', (doc) => {
//         console.log("EVENT DOCUMENT");
//         const elapsed = Math.round((Date.now() - startTime) / 1000);
//         pageCount++;
//         console.log(`   📄 [${elapsed}s] Page ${pageCount}: ${doc.metadata?.title || 'Processing...'}`);
//       });
      
//       watcher.on('error', (err) => {
//         console.error('❌ WebSocket error:', err?.error || err);
//         reject(err);
//       });
      
//       watcher.on('done', async (state) => {
//         console.log("EVENT DONE");
//         console.log(state);
//         const elapsed = Math.round((Date.now() - startTime) / 1000);
//         const totalDuration = Date.now() - overallStartTime;
//         const totalDurationSeconds = (totalDuration / 1000).toFixed(2);
        
//         // Get final status to ensure we have complete data
//         let finalStatus = state;
//         try {
//           const completeStatus = await firecrawl.getCrawlStatus(started.id);
//           if (completeStatus.status === 'completed') {
//             finalStatus = completeStatus;
//           }
//         } catch (error) {
//           console.log(`   ⚠️  Could not get final status, using event data: ${error.message}`);
//         }
        
//         console.log(`\n✅ CRAWL COMPLETED! (${elapsed}s)`);
//         console.log(`⏱️  Total time: ${totalDurationSeconds}s (${totalDuration}ms)`);
//         console.log(`   Total pages processed: ${finalStatus.total || 'N/A'}`);
//         console.log(`   Credits used: ${finalStatus.creditsUsed || 'N/A'}`);
//         console.log(`   Final status: ${finalStatus.status}`);
//         console.log(`   Pages per second: ${finalStatus.total ? (finalStatus.total / totalDurationSeconds).toFixed(2) : 'N/A'}`);
//         console.log(`   WebSocket events received: ${pageCount} documents`);
        
//         resolve(finalStatus);
//       });
//     });
    
//     // Begin watching (WS with HTTP fallback)
//     await watcher.start();
    
//     // Wait for WebSocket completion (event-driven)
//     try {
//       await Promise.race([
//         wsPromise,
//         new Promise((_, reject) => 
//           setTimeout(() => reject(new Error('WebSocket timeout')), 120000)
//         )
//       ]);
//     } catch (error) {
//       if (error.message === 'WebSocket timeout') {
//         console.log('⏰ WebSocket crawl timed out');
//       } else {
//         console.error('❌ WebSocket crawl error:', error.message);
//       }
//     }
    
//     console.log('\n' + '='.repeat(60));
    
//   } catch (error) {
//     console.error('❌ Error during WebSocket crawl test:', error.message);
//     if (error.response) {
//       console.error('Response status:', error.response.status);
//       console.error('Response data:', error.response.data);
//     }
//   }
// }

// Run the sequential crawls
runSequentialCrawls().then(() => {
  console.log('\n🎉 Sequential WebSocket crawl test completed!');
  process.exit(0);
}).catch(error => {
  console.error('💥 Test failed:', error);
  process.exit(1);
});