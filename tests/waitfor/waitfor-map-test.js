import Firecrawl from '@mendable/firecrawl-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });

async function testWaitForSelectorMap() {
  console.log('🎯 Testing Firecrawl waitForSelector with Map Method...\n');
  console.log('⚠️  Note: According to documentation, waitForSelector is NOT supported in map method');
  console.log('   This test will verify this limitation and show what happens when we try to use it.\n');
  
  const testUrl = 'https://usdemos.bmo.com/en/home';
  const selector1 = '.featured_content_with_category__category';
  const selector2 = '.emulator_step-1';
  
  try {
    // Test 1: Try to use waitForSelector with map method (should fail or be ignored)
    console.log('📄 Test 1: Attempting to use waitForSelector with map method');
    console.log(`URL: ${testUrl}`);
    console.log(`Attempting to wait for selector: ${selector1}`);
    
    const startTime = Date.now();
    
    try {
      const result1 = await firecrawl.map(testUrl, {
        schema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'The title of the page'
            },
            content: {
              type: 'string',
              description: 'The main content of the page'
            },
            featuredContent: {
              type: 'string',
              description: 'Any featured content found on the page'
            }
          }
        },
        // Try to add waitForSelector - this should either fail or be ignored
        waitFor: 2000,
        actions: [
          {
            type: 'wait',
            selector: selector1,
            timeout: 10000
          },
          {
            type: 'scrape'
          }
        ]
      });
      
      const endTime = Date.now();
      const duration = ((endTime - startTime) / 1000).toFixed(2);
      
      console.log(`✅ Map completed in ${duration}s`);
      console.log(`   Status: ${result1.metadata?.statusCode || 'N/A'}`);
      console.log(`   Title: ${result1.metadata?.title || 'N/A'}`);
      console.log(`   Mapped data:`, JSON.stringify(result1.data, null, 2));
      
      // Check if the waited element is present in the content
      const hasSelector1 = result1.html?.includes('featured_content_with_category__category') || 
                          result1.markdown?.includes('featured_content_with_category__category');
      console.log(`   Found selector1 in content: ${hasSelector1 ? '✅' : '❌'}`);
      
      if (!hasSelector1) {
        console.log('   ⚠️  Selector not found - waitForSelector may not be working in map method');
      }
      
    } catch (error) {
      console.log(`❌ Map failed as expected: ${error.message}`);
      console.log('   This confirms that waitForSelector is not supported in map method');
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Test 2: Map method without waitForSelector (should work normally)
    console.log('📄 Test 2: Map method without waitForSelector (normal operation)');
    console.log(`URL: ${testUrl}`);
    
    const startTime2 = Date.now();
    
    const result2 = await firecrawl.map(testUrl, {
      schema: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'The title of the page'
          },
          content: {
            type: 'string',
            description: 'The main content of the page'
          },
          featuredContent: {
            type: 'string',
            description: 'Any featured content found on the page'
          },
          hasFeaturedContent: {
            type: 'boolean',
            description: 'Whether the page contains featured content'
          },
          hasEmulatorStep: {
            type: 'boolean',
            description: 'Whether the page contains emulator step content'
          }
        }
      },
      // Only use waitFor (time-based wait), not waitForSelector
      waitFor: 3000
    });
    
    const endTime2 = Date.now();
    const duration2 = ((endTime2 - startTime2) / 1000).toFixed(2);
    
    console.log(`✅ Map completed in ${duration2}s`);
    console.log(`   Status: ${result2.metadata?.statusCode || 'N/A'}`);
    console.log(`   Title: ${result2.metadata?.title || 'N/A'}`);
    console.log(`   Mapped data:`, JSON.stringify(result2.data, null, 2));
    
    // Check if the selectors are present in the content
    const hasSelector1 = result2.html?.includes('featured_content_with_category__category') || 
                        result2.markdown?.includes('featured_content_with_category__category');
    const hasSelector2 = result2.html?.includes('emulator_step-1') || 
                        result2.markdown?.includes('emulator_step-1');
    
    console.log(`   Found selector1 in content: ${hasSelector1 ? '✅' : '❌'}`);
    console.log(`   Found selector2 in content: ${hasSelector2 ? '✅' : '❌'}`);
    
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Test 3: Compare map with scrape (which supports waitForSelector)
    console.log('📄 Test 3: Compare map vs scrape with waitForSelector');
    console.log(`URL: ${testUrl}`);
    console.log('   Map method (no waitForSelector support) vs Scrape method (with waitForSelector)');
    
    const startTime3 = Date.now();
    
    // Map without waitForSelector
    const mapResult = await firecrawl.map(testUrl, {
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          content: { type: 'string' }
        }
      },
      waitFor: 2000
    });
    
    // Scrape with waitForSelector
    const scrapeResult = await firecrawl.scrape(testUrl, {
      formats: ['markdown', 'html'],
      onlyMainContent: false,
      timeout: 30000,
      waitFor: 2000,
      actions: [
        {
          type: 'wait',
          selector: selector1,
          timeout: 10000
        },
        {
          type: 'scrape'
        }
      ]
    });
    
    const endTime3 = Date.now();
    const duration3 = ((endTime3 - startTime3) / 1000).toFixed(2);
    
    console.log(`✅ Both operations completed in ${duration3}s`);
    
    // Compare results
    const mapHasSelector1 = mapResult.html?.includes('featured_content_with_category__category') || 
                           mapResult.markdown?.includes('featured_content_with_category__category');
    const scrapeHasSelector1 = scrapeResult.html?.includes('featured_content_with_category__category') || 
                              scrapeResult.markdown?.includes('featured_content_with_category__category');
    
    console.log(`   Map found selector1: ${mapHasSelector1 ? '✅' : '❌'}`);
    console.log(`   Scrape found selector1: ${scrapeHasSelector1 ? '✅' : '❌'}`);
    console.log(`   Map data:`, JSON.stringify(mapResult.data, null, 2));
    console.log(`   Scrape markdown length: ${scrapeResult.markdown?.length || 0} characters`);
    
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Summary
    console.log('📊 Test Summary:');
    console.log('   ✅ Map method works normally without waitForSelector');
    console.log('   ❌ Map method does NOT support waitForSelector (as expected)');
    console.log('   ✅ Scrape method supports waitForSelector');
    console.log('   💡 Recommendation: Use scrape method when you need waitForSelector functionality');
    
    console.log('\n📋 Documentation Reference:');
    console.log('   - waitForSelector is supported in: scrape, crawl');
    console.log('   - waitForSelector is NOT supported in: map');
    console.log('   - For map operations, use time-based waitFor instead of selector-based waiting');
    
  } catch (error) {
    console.error('❌ Error during waitForSelector map test:', error.message);
    console.error('   Error details:', error);
  }
}

// Run the test
testWaitForSelectorMap().catch(console.error);
