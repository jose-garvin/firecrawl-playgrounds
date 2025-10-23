import Firecrawl from '@mendable/firecrawl-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

async function performanceComparison() {
  console.log('🚀 Firecrawl Performance Comparison Test\n');
  console.log('='.repeat(80));
  console.log('Testing the same URL with different crawl methods to compare performance');
  console.log('URL: https://docs.firecrawl.dev');
  console.log('Pages to crawl: 5');
  console.log('='.repeat(80));
  
  const testUrl = 'https://docs.firecrawl.dev';
  const testLimit = 5;
  const testOptions = {
    limit: testLimit,
    scrapeOptions: {
      formats: ['markdown']
    }
  };
  
  const results = {};
  
  try {
    // Test 1: Sync Crawl
    console.log('\n📄 Test 1: Sync Crawl (crawl method)');
    console.log('⏰ Starting sync crawl...');
    
    const syncStartTime = Date.now();
    const syncResult = await firecrawl.crawl(testUrl, testOptions);
    const syncDuration = Date.now() - syncStartTime;
    const syncDurationSeconds = (syncDuration / 1000).toFixed(2);
    
    results.sync = {
      method: 'Sync Crawl',
      duration: syncDuration,
      durationSeconds: syncDurationSeconds,
      pages: syncResult.total,
      credits: syncResult.creditsUsed,
      pagesPerSecond: (syncResult.total / syncDurationSeconds).toFixed(2)
    };
    
    console.log(`✅ Sync crawl completed in ${syncDurationSeconds}s`);
    console.log(`   Pages: ${syncResult.total}, Credits: ${syncResult.creditsUsed}`);
    console.log(`   Rate: ${results.sync.pagesPerSecond} pages/second`);
    
    // Wait a bit between tests
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 2: Async Crawl with Polling
    console.log('\n📄 Test 2: Async Crawl with Polling (startCrawl + getCrawlStatus)');
    console.log('⏰ Starting async crawl...');
    
    const asyncStartTime = Date.now();
    const asyncStarted = await firecrawl.startCrawl(testUrl, testOptions);
    console.log(`✅ Async crawl started! Job ID: ${asyncStarted.id}`);
    
    let asyncCompleted = false;
    let asyncAttempts = 0;
    const maxAsyncAttempts = 20;
    
    while (!asyncCompleted && asyncAttempts < maxAsyncAttempts) {
      const asyncStatus = await firecrawl.getCrawlStatus(asyncStarted.id);
      asyncAttempts++;
      
      if (asyncStatus.status === 'completed') {
        const asyncDuration = Date.now() - asyncStartTime;
        const asyncDurationSeconds = (asyncDuration / 1000).toFixed(2);
        
        results.async = {
          method: 'Async Crawl (Polling)',
          duration: asyncDuration,
          durationSeconds: asyncDurationSeconds,
          pages: asyncStatus.total,
          credits: asyncStatus.creditsUsed,
          pagesPerSecond: (asyncStatus.total / asyncDurationSeconds).toFixed(2),
          pollingAttempts: asyncAttempts
        };
        
        console.log(`✅ Async crawl completed in ${asyncDurationSeconds}s`);
        console.log(`   Pages: ${asyncStatus.total}, Credits: ${asyncStatus.creditsUsed}`);
        console.log(`   Rate: ${results.async.pagesPerSecond} pages/second`);
        console.log(`   Polling attempts: ${asyncAttempts}`);
        asyncCompleted = true;
      } else if (asyncStatus.status === 'failed') {
        console.log(`❌ Async crawl failed after ${asyncAttempts} attempts`);
        break;
      } else {
        console.log(`   Polling attempt ${asyncAttempts}: ${asyncStatus.status} (${asyncStatus.completed || 0}/${asyncStatus.total || 0})`);
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
    
    if (!asyncCompleted) {
      console.log('⏰ Async crawl timed out');
    }
    
    // Wait a bit between tests
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 3: WebSocket Crawl
    console.log('\n📄 Test 3: WebSocket Crawl (startCrawl + watcher)');
    console.log('⏰ Starting WebSocket crawl...');
    
    const wsStartTime = Date.now();
    const wsStarted = await firecrawl.startCrawl(testUrl, testOptions);
    console.log(`✅ WebSocket crawl started! Job ID: ${wsStarted.id}`);
    
    const wsWatcher = firecrawl.watcher(wsStarted.id, { 
      kind: 'crawl', 
      pollInterval: 2, 
      timeout: 120 
    });
    
    let wsCompleted = false;
    let wsPageCount = 0;
    
    // Promise to wait for WebSocket completion
    const wsPromise = new Promise((resolve, reject) => {
      wsWatcher.on('document', (doc) => {
        wsPageCount++;
        console.log(`   📄 WebSocket received page ${wsPageCount}: ${doc.metadata?.title || 'Processing...'}`);
      });
      
      wsWatcher.on('error', (err) => {
        console.error('❌ WebSocket error:', err?.error || err);
        reject(err);
      });
      
      wsWatcher.on('done', async (state) => {
        const wsDuration = Date.now() - wsStartTime;
        const wsDurationSeconds = (wsDuration / 1000).toFixed(2);
        
        // Get final status to ensure we have complete data
        let finalStatus = state;
        try {
          const completeStatus = await firecrawl.getCrawlStatus(wsStarted.id);
          if (completeStatus.status === 'completed') {
            finalStatus = completeStatus;
          }
        } catch (error) {
          console.log(`   ⚠️  Could not get final status, using event data: ${error.message}`);
        }
        
        results.websocket = {
          method: 'WebSocket Crawl',
          duration: wsDuration,
          durationSeconds: wsDurationSeconds,
          pages: finalStatus.total || 0,
          credits: finalStatus.creditsUsed || 0,
          pagesPerSecond: finalStatus.total ? (finalStatus.total / wsDurationSeconds).toFixed(2) : '0.00',
          eventsReceived: wsPageCount
        };
        
        console.log(`✅ WebSocket crawl completed in ${wsDurationSeconds}s`);
        console.log(`   Pages: ${finalStatus.total || 0}, Credits: ${finalStatus.creditsUsed || 0}`);
        console.log(`   Rate: ${results.websocket.pagesPerSecond} pages/second`);
        console.log(`   WebSocket events: ${wsPageCount}`);
        
        wsCompleted = true;
        resolve(finalStatus);
      });
    });
    
    // Start watching
    await wsWatcher.start();
    
    // Wait for WebSocket completion (event-driven)
    try {
      await Promise.race([
        wsPromise,
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('WebSocket timeout')), 120000)
        )
      ]);
    } catch (error) {
      if (error.message === 'WebSocket timeout') {
        console.log('⏰ WebSocket crawl timed out');
      } else {
        console.error('❌ WebSocket crawl error:', error.message);
      }
    }
    
    // Display Performance Summary
    console.log('\n' + '='.repeat(80));
    console.log('📊 PERFORMANCE COMPARISON SUMMARY');
    console.log('='.repeat(80));
    
    const methods = Object.keys(results);
    if (methods.length > 0) {
      console.log('\nMethod                 | Duration | Pages/sec | Credits | Polling/Events');
      console.log('-----------------------|----------|-----------|---------|----------------');
      
      methods.forEach(method => {
        const result = results[method];
        const pollingInfo = result.pollingAttempts ? `${result.pollingAttempts} attempts` : 
                           result.eventsReceived ? `${result.eventsReceived} events` : 'N/A';
        
        console.log(
          `${result.method.padEnd(22)} | ${result.durationSeconds.padStart(7)}s | ${result.pagesPerSecond.padStart(8)} | ${(result.credits || 0).toString().padStart(6)} | ${pollingInfo}`
        );
      });
      
      // Find fastest method
      const fastest = methods.reduce((fastest, method) => {
        return results[method].duration < results[fastest].duration ? method : fastest;
      });
      
      console.log(`\n🏆 Fastest method: ${results[fastest].method} (${results[fastest].durationSeconds}s)`);
      
      // Calculate efficiency metrics
      const syncResult = results.sync;
      if (syncResult) {
        console.log('\n📈 Efficiency Analysis:');
        methods.forEach(method => {
          if (method !== 'sync' && results[method]) {
            const efficiency = ((results[method].duration / syncResult.duration) * 100).toFixed(1);
            const status = results[method].duration < syncResult.duration ? 'faster' : 'slower';
            console.log(`   ${results[method].method}: ${efficiency}% of sync time (${status})`);
          }
        });
      }
    } else {
      console.log('❌ No tests completed successfully');
    }
    
    console.log('\n' + '='.repeat(80));
    
  } catch (error) {
    console.error('❌ Error during performance comparison:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the performance comparison
performanceComparison().then(() => {
  console.log('\n🎉 Performance comparison completed!');
  process.exit(0);
}).catch(error => {
  console.error('💥 Performance comparison failed:', error);
  process.exit(1);
});
