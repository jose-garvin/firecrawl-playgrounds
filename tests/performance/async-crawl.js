import Firecrawl from '@mendable/firecrawl-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

async function testAsyncCrawl() {
  console.log('🚀 Testing Firecrawl Async Crawl...\n');
  
  try {
    // Test 1: Async crawl with polling monitoring
    console.log('📄 Test 1: Async crawl with real-time polling');
    console.log('Crawling: https://docs.firecrawl.dev');
    
    // Start async crawl and monitor with polling
    console.log('👀 Starting async crawl with polling monitoring...\n');
    
    const overallStartTime = Date.now();
    console.log(`⏰ Starting async crawl at: ${new Date().toISOString()}`);
    
    const started = await firecrawl.startCrawl('https://docs.firecrawl.dev', {
      limit: 5,
      scrapeOptions: {
        formats: ['markdown']
      },
    });
    
    console.log(`✅ Async crawl started! Job ID: ${started.id}`);
    
    const startTime = Date.now();
    let pageCount = 0;
    let totalPages = 0;
    let attempts = 0;
    const maxAttempts = 20;
    
    while (attempts < maxAttempts) {
      const snapshot = await firecrawl.getCrawlStatus(started.id);
      const elapsed = Math.round((Date.now() - startTime) / 1000);
      
      if (snapshot.status === 'completed') {
        const totalDuration = Date.now() - overallStartTime;
        const totalDurationSeconds = (totalDuration / 1000).toFixed(2);
        
        console.log(`✅ DONE! Status: ${snapshot.status} (${elapsed}s)`);
        console.log(`⏱️  Total time: ${totalDurationSeconds}s (${totalDuration}ms)`);
        console.log(`   Total pages: ${snapshot.total}`);
        console.log(`   Credits used: ${snapshot.creditsUsed}`);
        console.log(`   Data entries: ${snapshot.data?.length || 0}`);
        console.log(`   Pages per second: ${(snapshot.total / totalDurationSeconds).toFixed(2)}`);
        console.log(`   Polling attempts: ${attempts + 1}`);
        
        if (snapshot.data && snapshot.data.length > 0) {
          console.log('\n📋 Sample data from first page:');
          const firstPage = snapshot.data[0];
          console.log(`   Title: ${firstPage.metadata?.title || 'N/A'}`);
          console.log(`   URL: ${firstPage.metadata?.sourceURL || 'N/A'}`);
          console.log(`   Status Code: ${firstPage.metadata?.statusCode || 'N/A'}`);
        }
        break;
        
      } else if (snapshot.status === 'failed') {
        console.log(`❌ FAILED! Status: ${snapshot.status} (${elapsed}s)`);
        break;
        
      } else {
        // Real-time progress updates
        const currentCompleted = snapshot.completed || 0;
        const currentTotal = snapshot.total || 0;
        
        if (currentCompleted > pageCount) {
          // New pages completed
          const newPages = currentCompleted - pageCount;
          for (let i = 0; i < newPages; i++) {
            const pageIndex = pageCount + i;
            const page = snapshot.data?.[pageIndex];
            if (page) {
              console.log(`   📄 [${elapsed}s] Page ${pageIndex + 1}: ${page.metadata?.title || 'Processing...'}`);
            } else {
              console.log(`   📄 [${elapsed}s] Page ${pageIndex + 1}: Processing...`);
            }
          }
          pageCount = currentCompleted;
        }
        
        if (currentTotal !== totalPages) {
          totalPages = currentTotal;
          console.log(`   📊 [${elapsed}s] Total pages to crawl: ${totalPages}`);
        }
        
        // Show current status
        console.log(`   🔄 [${elapsed}s] Status: ${snapshot.status} - ${currentCompleted}/${currentTotal} pages`);
      }
      
      attempts++;
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
    }
    
    if (attempts >= maxAttempts) {
      console.log('⏰ Timeout waiting for async crawl completion');
    }
    
    console.log('\n' + '='.repeat(60));
    
    // Test 2: Multiple concurrent crawls
    console.log('\n📄 Test 2: Multiple concurrent crawls');
    
    const urls = [
      'https://firecrawl.dev',
      'https://docs.firecrawl.dev/features/scrape'
    ];
    
    console.log(`Starting ${urls.length} concurrent crawls...`);
    const concurrentStartTime = Date.now();
    console.log(`⏰ Starting concurrent crawls at: ${new Date().toISOString()}`);
    
    const crawlPromises = urls.map(async (url, index) => {
      try {
        const crawlStartTime = Date.now();
        console.log(`   Starting crawl ${index + 1}: ${url}`);
        
        const result = await firecrawl.crawl(url, {
          limit: 5,
          scrapeOptions: {
            formats: ['markdown'],
          },
        });
        
        const crawlDuration = Date.now() - crawlStartTime;
        const crawlDurationSeconds = (crawlDuration / 1000).toFixed(2);
        
        console.log(`   ✅ Crawl ${index + 1} completed: ${result.completed}/${result.total} pages in ${crawlDurationSeconds}s`);
        return { 
          url, 
          success: true, 
          pages: result.completed, 
          duration: crawlDuration,
          durationSeconds: crawlDurationSeconds
        };
      } catch (error) {
        const crawlDuration = Date.now() - crawlStartTime;
        console.log(`   ❌ Crawl ${index + 1} failed: ${error.message} (${(crawlDuration / 1000).toFixed(2)}s)`);
        return { 
          url, 
          success: false, 
          error: error.message,
          duration: crawlDuration
        };
      }
    });
    
    const results = await Promise.all(crawlPromises);
    const totalConcurrentDuration = Date.now() - concurrentStartTime;
    const totalConcurrentDurationSeconds = (totalConcurrentDuration / 1000).toFixed(2);
    
    console.log('\n📊 Concurrent crawl results:');
    console.log(`⏱️  Total concurrent time: ${totalConcurrentDurationSeconds}s (${totalConcurrentDuration}ms)`);
    
    results.forEach((result, index) => {
      if (result.success) {
        console.log(`   ✅ ${result.url}: ${result.pages} pages in ${result.durationSeconds}s`);
      } else {
        console.log(`   ❌ ${result.url}: ${result.error} in ${(result.duration / 1000).toFixed(2)}s`);
      }
    });
    
  } catch (error) {
    console.error('❌ Error during async crawl test:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the test
testAsyncCrawl().then(() => {
  console.log('\n🎉 Async crawl test completed!');
  process.exit(0);
}).catch(error => {
  console.error('💥 Test failed:', error);
  process.exit(1);
});