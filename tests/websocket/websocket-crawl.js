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

// Run the sequential crawls
runSequentialCrawls().then(() => {
  console.log('\n🎉 Sequential WebSocket crawl test completed!');
  process.exit(0);
}).catch(error => {
  console.error('💥 Test failed:', error);
  process.exit(1);
});