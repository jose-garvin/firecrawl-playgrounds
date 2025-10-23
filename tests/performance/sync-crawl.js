import Firecrawl from '@mendable/firecrawl-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

async function testSyncCrawl() {
  console.log('🚀 Testing Firecrawl Sync Crawl...\n');
  
  try {
    // Test 1: Basic sync crawl with wait
    console.log('📄 Test 1: Basic sync crawl (crawlUrl and wait)');
    console.log('Crawling: https://docs.firecrawl.dev');
    
    const startTime = Date.now();
    console.log(`⏰ Starting sync crawl at: ${new Date().toISOString()}`);
    
    const crawlResult = await firecrawl.crawl('https://docs.firecrawl.dev', {
      limit: 5,
      scrapeOptions: {
        formats: ['markdown'],
        onlyMainContent: true,
      },
    });
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    const durationSeconds = (duration / 1000).toFixed(2);
    
    console.log(`✅ Sync crawl completed!`);
    console.log(`⏱️  Total time: ${durationSeconds}s (${duration}ms)`);
    console.log(`   Status: ${crawlResult.status}`);
    console.log(`   Total pages: ${crawlResult.total}`);
    console.log(`   Completed: ${crawlResult.completed}`);
    console.log(`   Credits used: ${crawlResult.creditsUsed}`);
    console.log(`   Data entries: ${crawlResult.data?.length || 0}`);
    console.log(`   Pages per second: ${(crawlResult.total / durationSeconds).toFixed(2)}`);
    
    if (crawlResult.data && crawlResult.data.length > 0) {
      console.log('\n📋 Sample data from first page:');
      const firstPage = crawlResult.data[0];
      console.log(`   Title: ${firstPage.metadata?.title || 'N/A'}`);
      console.log(`   URL: ${firstPage.metadata?.sourceURL || 'N/A'}`);
      console.log(`   Status Code: ${firstPage.metadata?.statusCode || 'N/A'}`);
      console.log(`   Markdown length: ${firstPage.markdown?.length || 0} characters`);
    }
    
    console.log('\n' + '='.repeat(60));
  } catch (error) {
    console.error('❌ Error during sync crawl test:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the test
testSyncCrawl().then(() => {
  console.log('\n🎉 Sync crawl test completed!');
  process.exit(0);
}).catch(error => {
  console.error('💥 Test failed:', error);
  process.exit(1);
});
